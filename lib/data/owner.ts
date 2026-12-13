import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Category, Dish, Restaurant, User } from "@/lib/domain/types";
import { analytics } from "./fixtures/platform";
import { db } from "./store";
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

/**
 * The signed-in owner. Fake for now: always Hanok Kitchen's owner.
 * Becomes a Better Auth session lookup (and redirect to /login) later.
 */
export async function getOwnerSession(): Promise<OwnerSession> {
  const restaurantId = "rest_hanok";
  return getOwnerSessionFor(restaurantId);
}

async function getOwnerSessionFor(restaurantId: string): Promise<OwnerSession> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.restaurant(restaurantId));

  const restaurant = db.restaurants.find((r) => r.id === restaurantId);
  const user = restaurant && db.users.find((u) => u.id === restaurant.ownerId);
  if (!restaurant || !user) throw new Error(`No owner session for ${restaurantId}`);
  return { user, restaurant };
}

export async function getOwnerMenu(restaurantId: string): Promise<OwnerMenu> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.restaurant(restaurantId));

  const categories = db.categories
    .filter((c) => c.restaurantId === restaurantId)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const order = new Map(categories.map((c, i) => [c.id, i]));

  const dishes = db.dishes
    .filter((d) => order.has(d.categoryId))
    .sort(
      (a, b) =>
        order.get(a.categoryId)! - order.get(b.categoryId)! || a.sortOrder - b.sortOrder,
    );

  return {
    categories: categories.map((c) => ({
      ...c,
      dishCount: dishes.filter((d) => d.categoryId === c.id).length,
    })),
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
