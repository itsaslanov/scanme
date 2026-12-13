import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type {
  AdminInvite,
  AdminSession,
  ISODateTime,
  LanguageCode,
  PlatformSettings,
  RestaurantStatus,
  User,
} from "@/lib/domain/types";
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

export type OverviewRange = "7d" | "30d" | "all";

export interface AdminOverview {
  range: OverviewRange;
  restaurantCount: number;
  restaurantsTrend: string;
  dishCount: number;
  dishesTrend: string;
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
  cacheTag(tags.admin);
  const admin = db.users.find((u) => u.id === "user_azizbek");
  if (!admin) throw new Error("No admin user");
  return admin;
}

/** Sidebar data: admin name + how many restaurants signed up since the last Restaurants visit. */
export async function getAdminShell(): Promise<{ name: string; newRestaurants: number }> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.admin, tags.restaurants);
  const admin = db.users.find((u) => u.id === "user_azizbek")!;
  const since = admin.lastSeenRestaurantsAt ?? "";
  return {
    name: admin.name,
    newRestaurants: db.restaurants.filter((r) => r.createdAt > since).length,
  };
}

export interface AdminSettings {
  profile: Pick<User, "name" | "email" | "passwordChangedAt" | "twoFactorEnabled">;
  sessions: AdminSession[];
  team: Pick<User, "id" | "name" | "email">[];
  invites: AdminInvite[];
  platform: PlatformSettings;
}

export async function getAdminSettings(): Promise<AdminSettings> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.admin, tags.platform);
  const admin = db.users.find((u) => u.id === "user_azizbek")!;
  return {
    profile: {
      name: admin.name,
      email: admin.email,
      passwordChangedAt: admin.passwordChangedAt,
      twoFactorEnabled: admin.twoFactorEnabled,
    },
    sessions: db.adminSessions.filter((x) => x.userId === admin.id),
    team: db.users.filter((u) => u.role === "admin").map(({ id, name, email }) => ({ id, name, email })),
    invites: [...db.adminInvites],
    platform: { ...db.platform },
  };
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

export async function getAdminOverview(range: OverviewRange = "30d"): Promise<AdminOverview> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.restaurants);

  const rows = allRows();
  const r = analytics.ranges[range];
  return {
    range,
    restaurantCount: rows.length,
    restaurantsTrend: r.newRestaurants,
    dishCount: rows.reduce((n, x) => n + x.dishCount, 0),
    dishesTrend: r.newDishes,
    menuScans: r.menuScans,
    menuScansTrend: r.menuScansTrend,
    translationsMade: r.translationsMade,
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
