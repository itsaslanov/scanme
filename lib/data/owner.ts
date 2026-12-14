import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Category, Dish, Restaurant, User } from "@/lib/domain/types";
import { prisma } from "@/lib/db";
import { popularDishes, restaurantScanStats, type PopularDishes } from "./analytics";
import { toCategory, toDish, toRestaurant, toUser } from "./mappers";
import { requireOwner } from "./session";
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

/** Hanok Kitchen, the demo restaurant: kept from being deleted. */
export const DEMO_OWNER_RESTAURANT_ID = "rest_hanok";

/**
 * The signed-in owner and their restaurant. Redirects to /owner/login when
 * nobody is signed in. Reads the request: call it inside <Suspense>.
 */
export async function getOwnerSession(): Promise<OwnerSession> {
  const { userId } = await requireOwner();
  return getOwnerSessionFor(userId);
}

async function getOwnerSessionFor(userId: string): Promise<OwnerSession> {
  "use cache";
  cacheLife("max");

  const row = await prisma.restaurant.findUnique({ where: { ownerId: userId }, include: { owner: true } });
  if (!row) throw new Error("This owner account has no restaurant");
  cacheTag(tags.restaurant(row.id));
  return { user: toUser(row.owner), restaurant: toRestaurant(row) };
}

/** The signed-in owner's menu. */
export async function getOwnerMenu(): Promise<OwnerMenu> {
  const { restaurant } = await getOwnerSession();
  return ownerMenu(restaurant.id);
}

async function ownerMenu(restaurantId: string): Promise<OwnerMenu> {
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

/** The signed-in owner's most popular dishes, last 30 days (QR page card, "인기" badges in the editor). */
export async function getOwnerPopularDishes(): Promise<PopularDishes> {
  const { restaurant } = await getOwnerSession();
  return popularDishes(restaurant.id);
}

/** QR page stats for the signed-in owner: this month's menu scans (MenuEvent), cached for minutes. */
export async function getOwnerQrStats(): Promise<OwnerQrStats> {
  const { restaurant } = await getOwnerSession();
  return restaurantScanStats(restaurant.id);
}
