import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { ISODateTime, LanguageCode, RestaurantStatus, User } from "@/lib/domain/types";
import { analytics } from "./fixtures/platform";
import { db } from "./store";
import { tags } from "./tags";

/** Super admin reads. English UI; restaurants shown by latin name with the original under it. */

/** Admin list status: "No menu yet" is derived (0 dishes), not stored. */
export type AdminRestaurantStatus = RestaurantStatus | "no-menu";

export interface AdminRestaurantRow {
  id: string;
  slug: string;
  name: string;
  originalName: string;
  areaLabel: string;
  ownerEmail: string;
  dishCount: number;
  scans30d: number;
  status: AdminRestaurantStatus;
  createdAt: ISODateTime;
}

export interface AdminRestaurantDetail extends AdminRestaurantRow {
  ownerName: string;
  topLanguage: LanguageCode | null;
}

export interface AdminOverview {
  restaurantCount: number;
  newRestaurantsThisMonth: number;
  dishCount: number;
  newDishesThisMonth: number;
  menuScans: number;
  menuScansTrend: string;
  translationsMade: number;
  weeklySignups: number[];
  guestLanguages: { language: LanguageCode; percent: number }[];
  recentSignups: AdminRestaurantRow[];
}

export const ADMIN_PAGE_SIZE = 8;

export interface ListRestaurantsInput {
  status?: AdminRestaurantStatus;
  query?: string;
  page?: number;
}

export interface RestaurantList {
  rows: AdminRestaurantRow[];
  total: number;
  page: number;
  pageCount: number;
  counts: Record<"all" | AdminRestaurantStatus, number>;
}

/** The signed-in admin. Fake for now; becomes Better Auth (admin + two-factor) later. */
export async function getAdminSession(): Promise<User> {
  "use cache";
  cacheLife("max");
  const admin = db.users.find((u) => u.role === "admin");
  if (!admin) throw new Error("No admin user");
  return admin;
}

function allRows(): AdminRestaurantRow[] {
  return db.restaurants
    .map((r) => {
      const categoryIds = new Set(
        db.categories.filter((c) => c.restaurantId === r.id).map((c) => c.id),
      );
      const dishCount = db.dishes.filter((d) => categoryIds.has(d.categoryId)).length;
      const owner = db.users.find((u) => u.id === r.ownerId);
      const status: AdminRestaurantStatus =
        r.status === "suspended" ? "suspended" : dishCount === 0 ? "no-menu" : "active";
      return {
        id: r.id,
        slug: r.slug,
        name: r.latinName,
        originalName: r.name,
        areaLabel: r.latinAreaLabel,
        ownerEmail: owner?.email ?? "",
        dishCount,
        scans30d: analytics.scans30d[r.id] ?? 0,
        status,
        createdAt: r.createdAt,
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getAdminOverview(): Promise<AdminOverview> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.restaurants);

  const rows = allRows();
  return {
    restaurantCount: rows.length,
    newRestaurantsThisMonth: analytics.newRestaurantsThisMonth,
    dishCount: rows.reduce((n, r) => n + r.dishCount, 0),
    newDishesThisMonth: analytics.newDishesThisMonth,
    menuScans: analytics.menuScans30d,
    menuScansTrend: analytics.menuScansTrend,
    translationsMade: analytics.translationsMade,
    weeklySignups: analytics.weeklySignups,
    guestLanguages: analytics.guestLanguages,
    recentSignups: rows.slice(0, 3),
  };
}

export async function listRestaurants(input: ListRestaurantsInput = {}): Promise<RestaurantList> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.restaurants);

  const rows = allRows();
  const q = input.query?.trim().toLowerCase();
  const searched = q
    ? rows.filter((r) =>
        [r.name, r.originalName, r.ownerEmail, r.areaLabel].some((f) =>
          f.toLowerCase().includes(q),
        ),
      )
    : rows;

  const counts = {
    all: searched.length,
    active: searched.filter((r) => r.status === "active").length,
    "no-menu": searched.filter((r) => r.status === "no-menu").length,
    suspended: searched.filter((r) => r.status === "suspended").length,
  };

  const filtered = input.status ? searched.filter((r) => r.status === input.status) : searched;
  const pageCount = Math.max(1, Math.ceil(filtered.length / ADMIN_PAGE_SIZE));
  const page = Math.min(Math.max(1, input.page ?? 1), pageCount);

  return {
    rows: filtered.slice((page - 1) * ADMIN_PAGE_SIZE, page * ADMIN_PAGE_SIZE),
    total: filtered.length,
    page,
    pageCount,
    counts,
  };
}

export async function getRestaurantDetail(id: string): Promise<AdminRestaurantDetail | null> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.restaurants, tags.restaurant(id));

  const row = allRows().find((r) => r.id === id);
  if (!row) return null;
  const restaurant = db.restaurants.find((r) => r.id === id)!;
  const owner = db.users.find((u) => u.id === restaurant.ownerId);
  return {
    ...row,
    ownerName: owner?.name ?? "",
    topLanguage: analytics.topLanguage[id] ?? null,
  };
}
