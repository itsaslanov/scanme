import "server-only";
import { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/db";
import { sourceHash } from "./hash";
import type { ItemText } from "./translator";

/**
 * Translation memory: one shared table of every translation made. Before the
 * translation service is called, the exact same source text is looked up here,
 * so "소주 / 참이슬 360ml" or the heading "음료" is translated once for all
 * restaurants, then copied.
 *
 * A match needs the same kind, menu language and source text. Only spacing is
 * tidied. Dishes match on name + description + ingredients together, since
 * the same name can need different wording.
 *
 * Bump MEMORY_VERSION when the prompt or model changes enough that old entries
 * should stop being reused; they are then ignored, not deleted.
 */
export const MEMORY_VERSION = "1";

const tidy = (s: string) => s.replace(/\s+/g, " ").trim();

export function dishMemoryKey(from: string, d: { name: string; description: string; ingredients: readonly string[] }): string {
  return sourceHash(["tm", MEMORY_VERSION, "dish", from, tidy(d.name), tidy(d.description), d.ingredients.map(tidy)]);
}

export function categoryMemoryKey(from: string, name: string): string {
  return sourceHash(["tm", MEMORY_VERSION, "category", from, tidy(name)]);
}

/** Stored translations for these languages. Hits count as uses. */
export async function recall<T>(key: string, languages: string[], valid: (v: unknown) => v is T): Promise<Map<string, T>> {
  const found = new Map<string, T>();
  if (languages.length === 0) return found;
  const rows = await prisma.translationMemory.findMany({ where: { key, language: { in: languages } } });
  for (const r of rows) if (valid(r.data)) found.set(r.language, r.data);
  if (found.size > 0) {
    await prisma.translationMemory.updateMany({
      where: { key, language: { in: [...found.keys()] } },
      data: { uses: { increment: 1 }, lastUsedAt: new Date() },
    });
  }
  return found;
}

/** Store new translations for reuse. Existing entries are kept (first translation wins). */
export async function remember(key: string, entries: Map<string, object>): Promise<void> {
  if (entries.size === 0) return;
  await prisma.translationMemory.createMany({
    data: [...entries].map(([language, data]) => ({ key, language, data: data as Prisma.InputJsonObject })),
    skipDuplicates: true,
  });
}

/** Accepts both the new { name, description } rows and older rows that also had gloss/ingredients. */
export function isDishText(v: unknown): v is ItemText {
  const d = v as Partial<ItemText> | null;
  return !!d && typeof d.name === "string" && d.name.length > 0 && typeof d.description === "string";
}

export function isCategoryText(v: unknown): v is { name: string } {
  return !!v && typeof (v as { name: unknown }).name === "string" && (v as { name: string }).name.length > 0;
}
