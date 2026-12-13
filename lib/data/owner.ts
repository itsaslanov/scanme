import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Category, Dish, Restaurant, User } from "@/lib/domain/types";
import { prisma } from "@/lib/db";
import { analytics } from "./fixtures/platform";
import { toCategory, toDish, toRestaurant, toUser } from "./mappers";
import { tags } from "./tags";

/**
 * Owner panel reads. Always the original menu-language records: the owner
 * never sees translations.
 */

export interface OwnerSession {
  user: User;
  restaurant: Restaurant;
}

export interface OwnerCategory extends Category {
  dishCount: number;
}

export interface OwnerMenu {
  categories: OwnerCategory[];
  /** All dishes, sorted by category order then dish order. */
  dishes: Dish[];
  stats: {
    dishCount: number;
    categoryCount: number;
    signatureCount: number;
  };
}

/** The demo owner's restaurant. Replaced by the Better Auth session lookup. */
export const DEMO_OWNER_RESTAURANT_ID = "rest_hanok";

/**
 * The signed-in owner. Fake for now: always Hanok Kitchen's owner.
 * Becomes a Better Auth session lookup (and redirect to /owner/login) later.
 */
export async function getOwnerSession(): Promise<OwnerSession> {
  return getOwnerSessionFor(DEMO_OWNER_RESTAURANT_ID);
}

async function getOwnerSessionFor(restaurantId: string): Promise<OwnerSession> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.restaurant(restaurantId));

  const row = await prisma.restaurant.findUnique({ where: { id: restaurantId }, include: { owner: true } });
  if (!row) throw new Error(`No owner session for ${restaurantId} (did you run \`npx prisma db seed\`?)`);
  return { user: toUser(row.owner), restaurant: toRestaurant(row) };
}

export async function getOwnerMenu(restaurantId: string): Promise<OwnerMenu> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.restaurant(restaurantId));

  const rows = await prisma.category.findMany({
    where: { restaurantId },
    orderBy: { sortOrder: "asc" },
    include: { dishes: { orderBy: { sortOrder: "asc" } } },
  });

  const categories = rows.map((c) => ({ ...toCategory(c), dishCount: c.dishes.length }));
  const dishes = rows.flatMap((c) => c.dishes.map(toDish));

  return {
    categories,
    dishes,
    stats: {
      dishCount: dishes.length,
      categoryCount: categories.length,
      signatureCount: dishes.filter((d) => d.isSignature).length,
    },
  };
}

export interface OwnerQrStats {
  scansThisMonth: number;
  /** Most-read guest language code, or null with no data yet. */
  topLanguage: string | null;
}

/** QR page stats. Stand-in for MenuEvent aggregation. */
export async function getOwnerQrStats(restaurantId: string): Promise<OwnerQrStats> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.restaurant(restaurantId));
  return {
    scansThisMonth: analytics.scansThisMonth[restaurantId] ?? 0,
    topLanguage: analytics.topLanguage[restaurantId] ?? null,
  };
}
