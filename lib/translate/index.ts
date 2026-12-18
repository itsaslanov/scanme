import "server-only";
import { revalidateTag } from "next/cache";
import type { LanguageCode } from "@/lib/domain/types";
import { prisma } from "@/lib/db";
import { tags } from "@/lib/data/tags";
import { createGeminiTranslator } from "./gemini";
import { categorySourceHash, dishSourceHash, latinSourceHash } from "./hash";
import { categoryMemoryKey, dishMemoryKey, isCategoryText, isDishText, recall, remember } from "./memory";
import { runGuarded, type RunReport } from "./run-guard";
import { prismaRunStore } from "./run-store";
import { detectSourceLanguage, pendingLanguages } from "./source";
import {
  type ItemText,
  type MenuContext,
  type TranslationLanguage,
  type Translator,
} from "./translator";

/**
 * Automatic menu translation.
 *
 * Owner saves trigger translation inside after(), so saving never waits on the
 * network. An update collects every missing or out-of-date category and dish
 * for the restaurant, checks translation memory first (0 API calls on hits),
 * and sends the remaining items to the translation service in one batched
 * request (chunked only when the batch is large).
 *
 * Each translation row stores a fingerprint of the text it came from; only
 * languages whose fingerprint is missing or out of date are done. Guests
 * never trigger any of this; until a translation exists they see the original.
 *
 * Off when the admin turns off "AI auto-translation" or no API key is set.
 * Errors are logged, never thrown: a failed translation must not break a save.
 */

let cached: Translator | null | undefined;

/** The configured translation service, or null when there is no key. */
export function getTranslator(): Translator | null {
  if (cached === undefined) {
    const key = process.env.GEMINI_API_KEY;
    cached = key ? createGeminiTranslator(key) : null;
  }
  return cached;
}

/** Admin's "AI auto-translation" switch (on unless turned off). */
async function switchedOn(): Promise<boolean> {
  const settings = await prisma.platformSettings.findUnique({ where: { id: 1 }, select: { autoTranslate: true } });
  return settings?.autoTranslate !== false;
}

/** The translator when translation is on, else null. */
async function enabled(): Promise<Translator | null> {
  const t = getTranslator();
  return t && (await switchedOn()) ? t : null;
}

/** Make guest menus show the new translations on their next load. Outside Next (scripts) there is no cache to expire. */
function expire(restaurantId: string) {
  try {
    revalidateTag(tags.restaurant(restaurantId), { expire: 0 });
  } catch {
    // Not running inside a Next.js request (e.g. the backfill script).
  }
}

async function run<T>(what: string, fn: () => Promise<T>, errors?: Set<string>): Promise<T | null> {
  try {
    return await fn();
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.warn(`[translate] ${what} failed:`, message);
    errors?.add(message);
    return null;
  }
}

/** Name romanizing is serialized per restaurant in this process (the menu translation uses the database lock, run-guard.ts). */
const queues = new Map<string, Promise<unknown>>();

function enqueue<T>(restaurantId: string, task: () => Promise<T>): Promise<T> {
  const previous = queues.get(restaurantId) ?? Promise.resolve();
  const current = previous.then(task, task);
  queues.set(restaurantId, current);
  const release = () => {
    if (queues.get(restaurantId) === current) queues.delete(restaurantId);
  };
  void current.then(release, release);
  return current;
}

/** What one pass over a restaurant did; becomes the RunReport. */
interface PassState {
  categories: number;
  dishes: number;
  translated: number;
  /** Dishes and categories Gemini could not translate. */
  failedItems: number;
  /** Items left alone because translation is off or has no key. */
  outstanding: number;
  errors: Set<string>;
}

/** Restaurant name and area in Latin letters (what foreign guests see in the header). */
async function romanizeRestaurantNow(restaurantId: string, given?: Translator | null): Promise<boolean> {
  const t = given === undefined ? await enabled() : given;
  if (!t) return false;
  const r = await prisma.restaurant.findUnique({ where: { id: restaurantId } });
  if (!r) return false;
  const hash = latinSourceHash(r);
  if (r.latinSourceHash === hash) return false;

  // Already Latin script: nothing to romanize.
  const latin = /^[\p{Script=Latin}\p{N}\p{P}\p{Zs}&]*$/u;
  const result =
    latin.test(r.name) && latin.test(r.areaLabel)
      ? { name: r.name, areaLabel: r.areaLabel }
      : await run(`restaurant ${restaurantId}`, () =>
          t.latin({ name: r.name, areaLabel: r.areaLabel }, r.menuLanguage as LanguageCode),
        );
  if (!result?.name) return false;

  await prisma.restaurant.update({
    where: { id: restaurantId },
    data: { latinName: result.name, latinAreaLabel: result.areaLabel || r.latinAreaLabel, latinSourceHash: hash },
  });
  expire(restaurantId);
  try {
    revalidateTag(tags.restaurants, { expire: 0 });
  } catch {
    // Outside Next.js.
  }
  return true;
}

export function romanizeRestaurant(restaurantId: string): Promise<boolean> {
  return enqueue(restaurantId, () => romanizeRestaurantNow(restaurantId));
}

const MAX_ERROR_LENGTH = 500;

function reportOf(state: PassState, unavailable: string): RunReport {
  const error = [...state.errors].join("; ").slice(0, MAX_ERROR_LENGTH);
  const failed = state.failedItems > 0 || state.errors.size > 0;
  const pending = !failed && state.outstanding > 0;
  return {
    status: failed ? "failed" : pending ? "pending" : "done",
    error: error || (pending ? unavailable : ""),
    translated: state.translated,
    failed: state.failedItems,
  };
}

/**
 * One pass: everything in the restaurant that is missing or out of date.
 * Never throws for Gemini problems: they land in `state` and the run's status.
 */
async function translatePass(restaurantId: string, state: PassState): Promise<RunReport> {
  const on = await switchedOn();
  const t = on ? getTranslator() : null;
  const unavailable = on ? "GEMINI_API_KEY is not set" : "AI auto-translation is switched off";
  if (on) await romanizeRestaurantNow(restaurantId, t);

  const r = await prisma.restaurant.findUnique({
    where: { id: restaurantId },
    select: { id: true, menuLanguage: true, cuisine: true },
  });
  if (!r) return reportOf(state, unavailable);

  const menuLanguage = r.menuLanguage;
  const ctx: MenuContext = { cuisine: r.cuisine };
  let changed = false;

  // ── Categories (one batched request for all outdated headings) ────────
  const catRows = await prisma.category.findMany({
    where: { restaurantId },
    orderBy: { sortOrder: "asc" },
    include: { translations: { select: { language: true, sourceHash: true } } },
  });

  const catWorks: {
    row: (typeof catRows)[number];
    source: TranslationLanguage;
    hash: string;
    to: TranslationLanguage[];
    result: Map<TranslationLanguage, string>;
    missing: TranslationLanguage[];
    reused: number;
  }[] = [];

  for (const c of catRows) {
    // The item's own language, not the restaurant's: a heading written in English on a Korean menu still needs "ko".
    const source = detectSourceLanguage(c.name, menuLanguage);
    const hash = categorySourceHash(c);
    const to = pendingLanguages(source, c.translations, hash);
    if (to.length === 0) continue;

    const result = new Map<TranslationLanguage, string>();
    let reused = 0;
    if (on) {
      const recalled = await recall(categoryMemoryKey(source, c.name), to, isCategoryText);
      for (const [language, value] of recalled) result.set(language as TranslationLanguage, value.name);
      reused = recalled.size;
    }
    const missing = to.filter((language) => !result.has(language));
    catWorks.push({ row: c, source, hash, to, result, missing, reused });
  }

  const pendingCats = catWorks.filter((w) => w.missing.length > 0);
  if (pendingCats.length > 0) {
    if (!t) state.outstanding += pendingCats.length;
    else {
      const outcome = await run(
        `categories ${restaurantId}`,
        () => t.categories(pendingCats.map((w) => ({ id: w.row.id, name: w.row.name })), ctx),
        state.errors,
      );
      if (!outcome) state.failedItems += pendingCats.length;
      else {
        for (const reason of outcome.failures.values()) state.errors.add(reason);
        for (const w of pendingCats) {
          const got = outcome.translations.get(w.row.id);
          if (!got) {
            state.failedItems++;
            continue;
          }
          const newlyRemembered = new Map<string, object>();
          for (const [language, text] of got) {
            if (!w.missing.includes(language)) continue;
            w.result.set(language, text.name);
            newlyRemembered.set(language, { name: text.name });
          }
          await remember(categoryMemoryKey(w.source, w.row.name), newlyRemembered);
        }
      }
    }
  }

  for (const w of catWorks) {
    if (w.result.size > 0) {
      await prisma.$transaction(
        [...w.result].map(([language, name]) =>
          prisma.categoryTranslation.upsert({
            where: { categoryId_language: { categoryId: w.row.id, language } },
            create: { categoryId: w.row.id, language, name, sourceHash: w.hash },
            update: { name, sourceHash: w.hash },
          }),
        ),
      );
      state.categories++;
      state.translated += w.result.size;
      changed = true;
      console.info(
        `[translate] category ${w.row.id}: ${[...w.result.keys()].join(", ")}${w.reused ? ` (${w.reused} from memory)` : ""}`,
      );
    }
    // Languages that couldn't be redone: drop their translation of the old text, as for dishes.
    const notRedone = w.to.filter((language) => !w.result.has(language));
    if (notRedone.length > 0) {
      const dropped = await prisma.categoryTranslation.deleteMany({
        where: { categoryId: w.row.id, language: { in: notRedone }, sourceHash: { notIn: [w.hash, ""] } },
      });
      if (dropped.count > 0) {
        changed = true;
        console.info(`[translate] category ${w.row.id}: removed ${dropped.count} out-of-date translation(s)`);
      }
    }
  }

  // ── Dishes (one batched request for all outdated dishes) ──────────────
  const dishRows = await prisma.dish.findMany({
    where: { category: { restaurantId } },
    include: {
      translations: { select: { language: true, sourceHash: true } },
      category: { select: { sortOrder: true } },
    },
  });
  dishRows.sort((a, b) => a.category.sortOrder - b.category.sortOrder || a.sortOrder - b.sortOrder);

  const dishWorks: {
    row: (typeof dishRows)[number];
    source: TranslationLanguage;
    hash: string;
    to: TranslationLanguage[];
    result: Map<TranslationLanguage, ItemText>;
    missing: TranslationLanguage[];
    reused: number;
  }[] = [];

  for (const d of dishRows) {
    const source = detectSourceLanguage(`${d.name} ${d.description}`, menuLanguage);
    const hash = dishSourceHash(d);
    const to = pendingLanguages(source, d.translations, hash);
    if (to.length === 0) continue;

    const result = new Map<TranslationLanguage, ItemText>();
    let reused = 0;
    if (on) {
      const recalled = await recall(dishMemoryKey(source, d), to, isDishText);
      for (const [language, value] of recalled) {
        result.set(language as TranslationLanguage, { name: value.name, description: value.description });
      }
      reused = recalled.size;
    }
    const missing = to.filter((language) => !result.has(language));
    dishWorks.push({ row: d, source, hash, to, result, missing, reused });
  }

  const pendingDishes = dishWorks.filter((w) => w.missing.length > 0);
  if (pendingDishes.length > 0) {
    if (!t) state.outstanding += pendingDishes.length;
    else {
      const outcome = await run(
        `dishes ${restaurantId}`,
        () => t.dishes(pendingDishes.map((w) => ({ id: w.row.id, name: w.row.name, description: w.row.description })), ctx),
        state.errors,
      );
      if (!outcome) state.failedItems += pendingDishes.length;
      else {
        for (const reason of outcome.failures.values()) state.errors.add(reason);
        // Valid items are kept (and remembered) even when others in the batch failed.
        for (const w of pendingDishes) {
          const got = outcome.translations.get(w.row.id);
          if (!got) {
            state.failedItems++;
            continue;
          }
          const newlyRemembered = new Map<string, object>();
          for (const [language, text] of got) {
            if (!w.missing.includes(language)) continue;
            const itemText: ItemText = { name: text.name, description: text.description };
            w.result.set(language, itemText);
            newlyRemembered.set(language, itemText);
          }
          await remember(dishMemoryKey(w.source, w.row), newlyRemembered);
        }
      }
    }
  }

  if (dishWorks.length > 0) {
    // The owner may have edited a dish while we waited: that save's follow-up pass takes over.
    const currentRows = await prisma.dish.findMany({
      where: { id: { in: dishWorks.map((w) => w.row.id) } },
      select: { id: true, name: true, description: true, ingredients: true },
    });
    const currentById = new Map(currentRows.map((row) => [row.id, row]));

    for (const w of dishWorks) {
      const now = currentById.get(w.row.id);
      if (!now || dishSourceHash(now) !== w.hash) continue;

      const upserts = [...w.result].map(([language, text]) => {
        const fields = { name: text.name, description: text.description, sourceHash: w.hash };
        return prisma.dishTranslation.upsert({
          where: { dishId_language: { dishId: w.row.id, language } },
          // New rows get empty gloss/ingredients (not in the batch payload); existing rows keep theirs.
          create: { dishId: w.row.id, language, ...fields, gloss: "", ingredients: [] },
          update: fields,
        });
      });
      if (upserts.length > 0) {
        await prisma.$transaction(upserts);
        state.dishes++;
        state.translated += upserts.length;
        changed = true;
        console.info(
          `[translate] dish ${w.row.id}: ${[...w.result.keys()].join(", ")}${w.reused ? ` (${w.reused} from memory)` : ""}`,
        );
      }

      // Languages that couldn't be redone: drop their translation of the old text.
      // "" (hand-written, or older than fingerprints) can't be judged here; saveDish handles those.
      const notRedone = w.to.filter((language) => !w.result.has(language));
      if (notRedone.length > 0) {
        const dropped = await prisma.dishTranslation.deleteMany({
          where: { dishId: w.row.id, language: { in: notRedone }, sourceHash: { notIn: [w.hash, ""] } },
        });
        if (dropped.count > 0) {
          changed = true;
          console.info(`[translate] dish ${w.row.id}: removed ${dropped.count} out-of-date translation(s)`);
        }
      }
    }
  }

  if (changed) expire(r.id);
  return reportOf(state, unavailable);
}

/**
 * Everything in one restaurant that is missing or out of date: name, categories,
 * dishes. All pending categories go as one batched request and all pending
 * dishes as another (chunked when needed), so saving many dishes stays cheap.
 *
 * One run per restaurant at a time, across server processes (run-guard.ts):
 * a call that arrives while a run is active returns `coalesced: true` at once
 * and the active run does one more pass for it. The outcome of every run
 * (status, last error, counts) is stored in TranslationRun.
 */
export async function translateRestaurant(
  restaurantId: string,
): Promise<{ categories: number; dishes: number; coalesced: boolean }> {
  let state!: PassState;
  const result = await runGuarded(prismaRunStore, restaurantId, () => {
    state = { categories: 0, dishes: 0, translated: 0, failedItems: 0, outstanding: 0, errors: new Set() };
    return translatePass(restaurantId, state);
  });
  if (!result.ran) return { categories: 0, dishes: 0, coalesced: true };
  return { categories: state.categories, dishes: state.dishes, coalesced: false };
}
