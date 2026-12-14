import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { LanguageCode } from "@/lib/domain/types";
import { prisma } from "@/lib/db";
import { tags } from "./tags";

/**
 * Analytics from MenuEvent (what guests do on menus) plus sign-up and dish
 * dates. Numbers change with every guest, so everything here is cached for
 * minutes, not tagged: callers merge these into their own longer-cached data
 * rather than calling them inside a `cacheLife("max")` scope (an explicit
 * outer lifetime would freeze them).
 *
 * "This month" is the calendar month in Korea (UTC+9, no daylight saving).
 */

const DAY_MS = 24 * 60 * 60 * 1000;
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/** Start of the current calendar month in Korea, as an instant. */
export function startOfMonthKst(now = Date.now()): Date {
  const k = new Date(now + KST_OFFSET_MS);
  return new Date(Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), 1) - KST_OFFSET_MS);
}

const daysAgo = (days: number, now = Date.now()) => new Date(now - days * DAY_MS);

export interface LanguageShare {
  language: LanguageCode;
  count: number;
  percent: number;
}

/** Scans by guest language since `since` (all restaurants, or one), most-read first. */
async function languageShares(since: Date | null, restaurantId?: string): Promise<LanguageShare[]> {
  const groups = await prisma.menuEvent.groupBy({
    by: ["language"],
    where: { type: "scan", ...(restaurantId ? { restaurantId } : {}), ...(since ? { createdAt: { gte: since } } : {}) },
    _count: { _all: true },
  });
  const total = groups.reduce((n, g) => n + g._count._all, 0);
  return groups
    .map((g) => ({ language: g.language, count: g._count._all, percent: total ? Math.round((g._count._all / total) * 100) : 0 }))
    .sort((a, b) => b.count - a.count || a.language.localeCompare(b.language));
}

// ── Owner ────────────────────────────────────────────────────────────────

export interface RestaurantScanStats {
  scansThisMonth: number;
  /** Language most guests read the menu in this month; null with no scans. */
  topLanguage: LanguageCode | null;
}

/** Owner QR page: this month's scans and top guest language. */
export async function restaurantScanStats(restaurantId: string): Promise<RestaurantScanStats> {
  "use cache";
  cacheLife("minutes");
  const shares = await languageShares(startOfMonthKst(), restaurantId);
  return {
    scansThisMonth: shares.reduce((n, s) => n + s.count, 0),
    topLanguage: shares[0]?.language ?? null,
  };
}

/** How many dishes earn the "인기" badge at most, and the adds each needs (so one guest can't make a dish popular). */
export const POPULAR_BADGE = { top: 3, minAdds: 5 } as const;
/** Dishes listed in the owner's "인기 메뉴" card. */
const POPULAR_LIST_SIZE = 5;

export interface PopularDish {
  id: string;
  name: string;
  photoUrl: string | null;
  isAvailable: boolean;
  /** Times guests added it to their order, last 30 days. */
  adds: number;
  /** Times guests opened it, last 30 days. */
  views: number;
}

export interface PopularDishes {
  /** Most-added first (views break ties); only dishes guests interacted with. */
  ranking: PopularDish[];
  /** Dishes that get the "인기" badge (POPULAR_BADGE). */
  badgeIds: string[];
}

/**
 * The restaurant's most popular dishes over the last 30 days, from what guests
 * add to their order (the strongest sign they want it) and, to break ties,
 * which dishes they open. Deleted dishes drop out; names are the current ones.
 */
export async function popularDishes(restaurantId: string): Promise<PopularDishes> {
  "use cache";
  cacheLife("minutes");
  // Renaming or deleting a dish shows here at once, not minutes later.
  cacheTag(tags.restaurant(restaurantId));

  const groups = await prisma.menuEvent.groupBy({
    by: ["dishId", "type"],
    where: { restaurantId, type: { in: ["add", "view"] }, dishId: { not: null }, createdAt: { gte: daysAgo(30) } },
    _count: { _all: true },
  });
  const counts = new Map<string, { adds: number; views: number }>();
  for (const g of groups) {
    const c = counts.get(g.dishId!) ?? { adds: 0, views: 0 };
    if (g.type === "add") c.adds += g._count._all;
    else c.views += g._count._all;
    counts.set(g.dishId!, c);
  }
  if (counts.size === 0) return { ranking: [], badgeIds: [] };

  const dishes = await prisma.dish.findMany({
    where: { id: { in: [...counts.keys()] }, category: { restaurantId } },
    select: { id: true, name: true, photoUrl: true, isAvailable: true },
  });
  const ranked = dishes
    .map((d) => ({ ...d, ...counts.get(d.id)! }))
    .sort((a, b) => b.adds - a.adds || b.views - a.views || a.name.localeCompare(b.name));

  return {
    ranking: ranked.slice(0, POPULAR_LIST_SIZE),
    badgeIds: ranked
      .slice(0, POPULAR_BADGE.top)
      .filter((d) => d.adds >= POPULAR_BADGE.minAdds)
      .map((d) => d.id),
  };
}

/**
 * Dish ids with the "Popular" badge on guest menus: the same rule as the
 * owner's "인기" badge. Hourly rather than by the minute: guest pages are
 * cached, and a page is only re-rendered as often as its shortest cache, so
 * a busy menu isn't rebuilt every minute for a 30-day ranking. An owner edit
 * (restaurant tag) refreshes it too.
 */
export async function popularDishIdsForGuests(restaurantId: string): Promise<string[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.restaurant(restaurantId));
  return (await popularDishes(restaurantId)).badgeIds;
}

// ── Admin ────────────────────────────────────────────────────────────────

/** Scans in the last 30 days, per restaurant id (restaurants with none are missing). */
export async function scans30dByRestaurant(): Promise<Record<string, number>> {
  "use cache";
  cacheLife("minutes");
  const groups = await prisma.menuEvent.groupBy({
    by: ["restaurantId"],
    where: { type: "scan", createdAt: { gte: daysAgo(30) } },
    _count: { _all: true },
  });
  return Object.fromEntries(groups.map((g) => [g.restaurantId, g._count._all]));
}

/** Admin restaurant detail: most-read guest language over the last 30 days. */
export async function topLanguage30d(restaurantId: string): Promise<LanguageCode | null> {
  "use cache";
  cacheLife("minutes");
  return (await languageShares(daysAgo(30), restaurantId))[0]?.language ?? null;
}

export type StatsRange = "7d" | "30d" | "all";

export interface OverviewStats {
  menuScans: number;
  menuScansTrend: string;
  restaurantsTrend: string;
  dishesTrend: string;
  /** Dish and category translations live on menus now (all ranges). */
  translationsMade: number;
  /** Sign-ups per week, oldest first; the last is the past 7 days. */
  weeklySignups: number[];
  /** Top 5 guest languages by scans in the range. */
  guestLanguages: LanguageShare[];
}

const RANGE_DAYS: Record<StatsRange, number | null> = { "7d": 7, "30d": 30, all: null };
const PERIOD: Record<StatsRange, string> = { "7d": "week", "30d": "month", all: "" };
export const SIGNUP_WEEKS = 12;

/** Admin Overview numbers that change with guests and time. */
export async function overviewStats(range: StatsRange): Promise<OverviewStats> {
  "use cache";
  cacheLife("minutes");

  const now = Date.now();
  const days = RANGE_DAYS[range];
  const since = days ? daysAgo(days, now) : null;
  const before = days ? daysAgo(2 * days, now) : null;
  const inRange = since ? { createdAt: { gte: since } } : {};

  const [menuScans, previousScans, newRestaurants, newDishes, dishTr, categoryTr, signups, guestLanguages] =
    await Promise.all([
      prisma.menuEvent.count({ where: { type: "scan", ...inRange } }),
      since && before
        ? prisma.menuEvent.count({ where: { type: "scan", createdAt: { gte: before, lt: since } } })
        : Promise.resolve(0),
      prisma.restaurant.count({ where: inRange }),
      prisma.dish.count({ where: inRange }),
      prisma.dishTranslation.count(),
      prisma.categoryTranslation.count(),
      prisma.restaurant.findMany({
        where: { createdAt: { gte: daysAgo(SIGNUP_WEEKS * 7, now) } },
        select: { createdAt: true },
      }),
      languageShares(since),
    ]);

  const weeklySignups = Array<number>(SIGNUP_WEEKS).fill(0);
  for (const { createdAt } of signups) {
    const weeksAgo = Math.floor((now - createdAt.getTime()) / (7 * DAY_MS));
    if (weeksAgo >= 0 && weeksAgo < SIGNUP_WEEKS) weeklySignups[SIGNUP_WEEKS - 1 - weeksAgo]++;
  }

  const period = PERIOD[range];
  const added = (n: number) => (range === "all" ? "Since launch" : `+${n.toLocaleString("en-US")} this ${period}`);
  return {
    menuScans,
    menuScansTrend: range === "all" ? "Since launch" : scanTrend(menuScans, previousScans, period),
    restaurantsTrend: added(newRestaurants),
    dishesTrend: added(newDishes),
    translationsMade: dishTr + categoryTr,
    weeklySignups,
    guestLanguages: guestLanguages.slice(0, 5),
  };
}

/** "+22% vs last month", "−8% vs last week", or plain words when there's nothing to compare. */
export function scanTrend(current: number, previous: number, period: string): string {
  if (previous === 0) return current === 0 ? "No scans yet" : `New this ${period}`;
  const pct = Math.round(((current - previous) / previous) * 100);
  return `${pct > 0 ? "+" : pct < 0 ? "−" : "±"}${Math.abs(pct)}% vs last ${period}`;
}
