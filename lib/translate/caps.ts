/**
 * Upper bounds on what one translation run sends to Gemini, so a very long
 * text or a huge menu can't turn into a large bill.
 *
 * Text limits match what the owner forms accept (lib/data/owner-actions.ts,
 * auth-actions.ts), so normal saves never hit them; they only stop text that
 * got in some other way. Items over the per-run count aren't dropped: they
 * stay untranslated and the next run takes them.
 */
export const SEND_CAPS = {
  /** saveDish: name ≤ 60. */
  dishName: 60,
  /** saveDish keeps the first 500 characters of a description. */
  dishDescription: 500,
  /** createCategory: name ≤ 30. */
  categoryName: 30,
  /** Sign-up and admin: restaurant name ≤ 40. */
  restaurantName: 40,
  /** Area label ("Seoul, Jongno-gu") and cuisine, sent as context. */
  shortText: 60,
  /** Dishes per run: 4 Gemini requests of 25. */
  dishesPerRun: 100,
  /** Category headings per run: 2 Gemini requests of 25. */
  categoriesPerRun: 50,
} as const;

/** The text cut to `max` characters (whole code points, so no half emoji). */
export function capText(text: string, max: number): string {
  const chars = Array.from(text);
  return chars.length <= max ? text : chars.slice(0, max).join("");
}

/** The first `max` items to send now, and how many wait for the next run. */
export function capItems<T>(items: T[], max: number): { now: T[]; later: number } {
  return { now: items.slice(0, max), later: Math.max(0, items.length - max) };
}
