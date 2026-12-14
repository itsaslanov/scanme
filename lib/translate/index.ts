import "server-only";
import { revalidateTag } from "next/cache";
import type { LanguageCode } from "@/lib/domain/types";
import { prisma } from "@/lib/db";
import { tags } from "@/lib/data/tags";
import { LANGUAGES } from "@/lib/i18n/languages";
import { createGeminiTranslator } from "./gemini";
import { categorySourceHash, dishSourceHash, latinSourceHash } from "./hash";
import { categoryMemoryKey, dishMemoryKey, isCategoryText, isDishText, recall, remember } from "./memory";
import type { DishText, Translator } from "./translator";

/**
 * Automatic menu translation.
 *
 * Owner actions call these through after(), so saving never waits on the
 * translation. Each translation row stores a fingerprint of the text it came
 * from; only languages whose fingerprint is missing or out of date are done,
 * so re-saving an unchanged dish costs nothing. Those are taken from the
 * shared translation memory when the same text was translated before
 * (memory.ts), and only the rest go to the translation service. Guests never
 * trigger any of this; until a translation exists they see the original text.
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

const ALL_CODES = LANGUAGES.map((l) => l.code);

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

/** Owners often save several times while fixing a typo: wait, then translate only the latest text. */
const SETTLE_MS = 8_000;

/** translateDish after a short pause (owner saves call this through after()). */
export async function translateDishSoon(dishId: string): Promise<number> {
  await new Promise((r) => setTimeout(r, SETTLE_MS));
  return translateDish(dishId);
}

/** Make guest menus show the new translations on their next load. Outside Next (scripts) there is no cache to expire. */
function expire(restaurantId: string) {
  try {
    revalidateTag(tags.restaurant(restaurantId), { expire: 0 });
  } catch {
    // Not running inside a Next.js request (e.g. the backfill script).
  }
}

function targets(menuLanguage: string, existing: { language: string; sourceHash: string }[], hash: string): LanguageCode[] {
  const fresh = new Set(existing.filter((e) => e.sourceHash === hash).map((e) => e.language));
  return ALL_CODES.filter((c) => c !== menuLanguage && !fresh.has(c));
}

async function run<T>(what: string, fn: () => Promise<T>): Promise<T | null> {
  try {
    return await fn();
  } catch (e) {
    console.warn(`[translate] ${what} failed:`, e instanceof Error ? e.message : e);
    return null;
  }
}

/**
 * Translate one dish into every guest language that is missing or out of date:
 * from translation memory when the same text was translated before (any
 * restaurant), from the translation service otherwise. Returns how many
 * languages were saved.
 *
 * Saving a dish keeps its old translations, so guests keep a translated menu
 * while this runs. When a language can't be redone (translation switched off,
 * no key and no memory hit, service failure), its out-of-date translation is
 * removed here, so guests see the owner's current text, never a translation
 * of the old one.
 */
export async function translateDish(dishId: string): Promise<number> {
  const dish = await prisma.dish.findUnique({
    where: { id: dishId },
    include: {
      translations: { select: { language: true, sourceHash: true } },
      category: { select: { restaurant: { select: { id: true, menuLanguage: true, cuisine: true } } } },
    },
  });
  if (!dish) return 0;
  const r = dish.category.restaurant;
  const hash = dishSourceHash(dish);
  const to = targets(r.menuLanguage, dish.translations, hash);
  if (to.length === 0) return 0;

  const result = new Map<string, DishText>();
  let reused = 0;
  if (await switchedOn()) {
    const memKey = dishMemoryKey(r.menuLanguage, dish);
    for (const [l, v] of await recall(memKey, to, isDishText)) result.set(l, v);
    reused = result.size;
    const missing = to.filter((l) => !result.has(l));
    const t = getTranslator();
    if (missing.length > 0 && t) {
      const source = { name: dish.name, description: dish.description, ingredients: dish.ingredients };
      const fresh = await run(`dish ${dishId}`, () => t.dish(source, r.menuLanguage as LanguageCode, missing, { cuisine: r.cuisine }));
      if (fresh?.size) {
        await remember(memKey, fresh);
        for (const [l, v] of fresh) result.set(l, v);
      }
    }
  }

  // The owner may have edited the dish while we waited: that save's own run takes over.
  const now = await prisma.dish.findUnique({ where: { id: dishId }, select: { name: true, description: true, ingredients: true } });
  if (!now || dishSourceHash(now) !== hash) return 0;

  if (result.size > 0) {
    await prisma.$transaction(
      [...result].map(([language, text]) => {
        const fields = { name: text.name, gloss: text.gloss, description: text.description, ingredients: text.ingredients };
        return prisma.dishTranslation.upsert({
          where: { dishId_language: { dishId, language } },
          create: { dishId, language, ...fields, sourceHash: hash },
          update: { ...fields, sourceHash: hash },
        });
      }),
    );
  }
  // Languages that couldn't be redone: drop their translation of the old text.
  // "" (hand-written, or older than fingerprints) can't be judged here; saveDish handles those.
  const unchanged = to.filter((l) => !result.has(l));
  const dropped = unchanged.length
    ? (
        await prisma.dishTranslation.deleteMany({
          where: { dishId, language: { in: unchanged }, sourceHash: { notIn: [hash, ""] } },
        })
      ).count
    : 0;

  if (result.size === 0 && dropped === 0) return 0;
  expire(r.id);
  if (result.size > 0) {
    console.info(`[translate] dish ${dishId}: ${[...result.keys()].join(", ")}${reused ? ` (${reused} from memory)` : ""}`);
  }
  if (dropped > 0) console.info(`[translate] dish ${dishId}: removed ${dropped} out-of-date translation(s)`);
  return result.size;
}

/** Translate one category heading into every guest language that is missing or out of date (memory first). */
export async function translateCategory(categoryId: string): Promise<number> {
  if (!(await switchedOn())) return 0;
  const cat = await prisma.category.findUnique({
    where: { id: categoryId },
    include: {
      translations: { select: { language: true, sourceHash: true } },
      restaurant: { select: { id: true, menuLanguage: true, cuisine: true } },
    },
  });
  if (!cat) return 0;
  const hash = categorySourceHash(cat);
  const to = targets(cat.restaurant.menuLanguage, cat.translations, hash);
  if (to.length === 0) return 0;

  const memKey = categoryMemoryKey(cat.restaurant.menuLanguage, cat.name);
  const result = new Map([...(await recall(memKey, to, isCategoryText))].map(([l, v]) => [l, v.name]));
  const missing = to.filter((l) => !result.has(l));
  const t = getTranslator();
  if (missing.length > 0 && t) {
    const fresh = await run(`category ${categoryId}`, () =>
      t.category(cat.name, cat.restaurant.menuLanguage as LanguageCode, missing, { cuisine: cat.restaurant.cuisine }),
    );
    if (fresh?.size) {
      await remember(memKey, new Map([...fresh].map(([l, name]) => [l, { name }])));
      for (const [l, v] of fresh) result.set(l, v);
    }
  }
  if (result.size === 0) return 0;

  await prisma.$transaction(
    [...result].map(([language, name]) =>
      prisma.categoryTranslation.upsert({
        where: { categoryId_language: { categoryId, language } },
        create: { categoryId, language, name, sourceHash: hash },
        update: { name, sourceHash: hash },
      }),
    ),
  );
  expire(cat.restaurant.id);
  const reused = to.length - missing.length;
  console.info(`[translate] category ${categoryId}: ${[...result.keys()].join(", ")}${reused ? ` (${reused} from memory)` : ""}`);
  return result.size;
}

/** Restaurant name and area in Latin letters (what foreign guests see in the header). */
export async function romanizeRestaurant(restaurantId: string): Promise<boolean> {
  const t = await enabled();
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
      : await run(`restaurant ${restaurantId}`, () => t.latin({ name: r.name, areaLabel: r.areaLabel }, r.menuLanguage as LanguageCode));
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

/** Everything in one restaurant that is missing or out of date: name, categories, dishes. One at a time, to stay inside free-tier rate limits. */
export async function translateRestaurant(restaurantId: string): Promise<{ categories: number; dishes: number }> {
  const done = { categories: 0, dishes: 0 };
  if (!(await switchedOn())) return done;
  await romanizeRestaurant(restaurantId);
  const categories = await prisma.category.findMany({
    where: { restaurantId },
    orderBy: { sortOrder: "asc" },
    select: { id: true, dishes: { orderBy: { sortOrder: "asc" }, select: { id: true } } },
  });
  for (const c of categories) {
    if (await translateCategory(c.id)) done.categories++;
    for (const d of c.dishes) if (await translateDish(d.id)) done.dishes++;
  }
  return done;
}
