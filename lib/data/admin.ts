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
import { prisma } from "@/lib/db";
import { overviewStats, scans30dByRestaurant, topLanguage30d } from "./analytics";
import { toUser } from "./mappers";
import { getPlatformSettings } from "./platform";
import { requireAdmin } from "./session";
import { tags } from "./tags";

/**
 * Super admin reads. English UI; restaurants shown by latin name with the original under it.
 * Every exported read checks the admin session first (requireAdmin), then calls
 * an unexported cached function, so a page can never stream data to a visitor
 * who is not signed in.
 */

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
  /** Sign-ups per week, last 12 weeks, oldest first. */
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

/**
 * The signed-in admin. Redirects to /admin/login when nobody (or a non-admin)
 * is signed in. Reads the request: call it inside <Suspense>.
 */
export async function getAdminSession(): Promise<User> {
  const { userId } = await requireAdmin();
  return getAdminUser(userId);
}

async function getAdminUser(userId: string): Promise<User> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.admin);
  return toUser(await prisma.user.findUniqueOrThrow({ where: { id: userId } }));
}

/** Sidebar data: admin name + how many restaurants signed up since the last Restaurants visit. */
export async function getAdminShell(): Promise<{ name: string; newRestaurants: number }> {
  const { userId } = await requireAdmin();
  return getAdminShellFor(userId);
}

async function getAdminShellFor(userId: string): Promise<{ name: string; newRestaurants: number }> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.admin, tags.restaurants);
  const admin = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  const newRestaurants = await prisma.restaurant.count({
    where: admin.lastSeenRestaurantsAt ? { createdAt: { gt: admin.lastSeenRestaurantsAt } } : undefined,
  });
  return { name: admin.name, newRestaurants };
}

export interface AdminSettings {
  profile: Pick<User, "name" | "email" | "passwordChangedAt" | "twoFactorEnabled">;
  sessions: AdminSession[];
  team: Pick<User, "id" | "name" | "email">[];
  invites: AdminInvite[];
  platform: PlatformSettings;
}

export async function getAdminSettings(): Promise<AdminSettings> {
  const { userId, sessionId } = await requireAdmin();
  // Sessions are read fresh (they change on every sign-in); the rest is cached.
  const [cached, sessions] = await Promise.all([
    getAdminSettingsFor(userId),
    prisma.session.findMany({
      where: { userId, expiresAt: { gt: new Date() } },
      orderBy: { updatedAt: "desc" },
    }),
  ]);
  return {
    ...cached,
    sessions: sessions.map((x) => ({
      id: x.id,
      userId: x.userId,
      ...describeDevice(x.userAgent),
      location: x.location ?? "Unknown location",
      lastActiveAt: x.updatedAt.toISOString(),
      current: x.id === sessionId,
    })),
  };
}

async function getAdminSettingsFor(userId: string): Promise<Omit<AdminSettings, "sessions">> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.admin, tags.platform);
  const [admin, team, invites, platform] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: userId } }),
    prisma.user.findMany({ where: { role: "admin" }, select: { id: true, name: true, email: true }, orderBy: { createdAt: "asc" } }),
    prisma.adminInvite.findMany({ orderBy: { invitedAt: "asc" } }),
    getPlatformSettings(),
  ]);
  return {
    profile: {
      name: admin.name,
      email: admin.email,
      passwordChangedAt: admin.passwordChangedAt.toISOString(),
      twoFactorEnabled: admin.twoFactorEnabled,
    },
    team,
    invites: invites.map((i) => ({ email: i.email, invitedAt: i.invitedAt.toISOString() })),
    platform,
  };
}

/** "MacBook · Chrome" style label from a user agent. */
function describeDevice(ua: string | null): Pick<AdminSession, "device" | "label"> {
  const s = ua ?? "";
  const phone = /iPhone|Android.+Mobile|Mobile Safari/i.test(s);
  const os = /iPhone/i.test(s)
    ? "iPhone"
    : /iPad/i.test(s)
      ? "iPad"
      : /Android/i.test(s)
        ? "Android"
        : /Mac OS X|Macintosh/i.test(s)
          ? "Mac"
          : /Windows/i.test(s)
            ? "Windows"
            : /Linux/i.test(s)
              ? "Linux"
              : "Unknown device";
  const browser = /Edg\//.test(s)
    ? "Edge"
    : /Whale\//.test(s)
      ? "Whale"
      : /SamsungBrowser\//.test(s)
        ? "Samsung Internet"
        : /Chrome\/|CriOS\//.test(s)
          ? "Chrome"
          : /Firefox\/|FxiOS\//.test(s)
            ? "Firefox"
            : /Safari\//.test(s)
              ? "Safari"
              : null;
  return { device: phone ? "phone" : "laptop", label: browser ? `${os} · ${browser}` : os };
}

async function allRows(): Promise<AdminRestaurantRow[]> {
  const rows = await prisma.restaurant.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      owner: { select: { email: true } },
      categories: { select: { _count: { select: { dishes: true } } } },
    },
  });
  return rows.map((r) => {
    const dishCount = r.categories.reduce((n, c) => n + c._count.dishes, 0);
    const status: AdminRestaurantStatus =
      r.status === "suspended" ? "suspended" : dishCount === 0 ? "no-menu" : "active";
    return {
      id: r.id,
      slug: r.slug,
      name: r.latinName,
      originalName: r.name,
      areaLabel: r.latinAreaLabel,
      ownerEmail: r.owner.email,
      dishCount,
      // Filled in by withScans(): scan counts change by the minute, this list doesn't.
      scans30d: 0,
      status,
      createdAt: r.createdAt.toISOString(),
    };
  });
}

/** Rows with their live 30-day scan counts (lib/data/analytics.ts, cached for minutes). */
async function withScans<T extends { id: string; scans30d: number }>(rows: T[]): Promise<T[]> {
  const scans = await scans30dByRestaurant();
  return rows.map((r) => ({ ...r, scans30d: scans[r.id] ?? 0 }));
}

export async function getAdminOverview(range: OverviewRange = "30d"): Promise<AdminOverview> {
  await requireAdmin();
  // Restaurant counts are cached until a restaurant changes; guest numbers for a few minutes.
  const [base, stats] = await Promise.all([overview(), overviewStats(range)]);
  return {
    range,
    restaurantCount: base.restaurantCount,
    restaurantsTrend: stats.restaurantsTrend,
    dishCount: base.dishCount,
    dishesTrend: stats.dishesTrend,
    menuScans: stats.menuScans,
    menuScansTrend: stats.menuScansTrend,
    translationsMade: stats.translationsMade,
    weeklySignups: stats.weeklySignups,
    guestLanguages: stats.guestLanguages.map(({ language, percent }) => ({ language, percent })),
    recentSignups: await withScans(base.recentSignups),
  };
}

async function overview(): Promise<{ restaurantCount: number; dishCount: number; recentSignups: AdminRestaurantRow[] }> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.restaurants);

  const rows = await allRows();
  return {
    restaurantCount: rows.length,
    dishCount: rows.reduce((n, x) => n + x.dishCount, 0),
    recentSignups: rows.slice(0, 3),
  };
}

export async function listRestaurants(input: ListRestaurantsInput = {}): Promise<RestaurantList> {
  await requireAdmin();
  const list = await restaurantList(input);
  return { ...list, rows: await withScans(list.rows) };
}

async function restaurantList(input: ListRestaurantsInput): Promise<RestaurantList> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.restaurants);

  const rows = await allRows();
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
  await requireAdmin();
  const detail = await restaurantDetail(id);
  if (!detail) return null;
  const [[row], topLanguage] = await Promise.all([withScans([detail]), topLanguage30d(id)]);
  return { ...row, topLanguage };
}

async function restaurantDetail(id: string): Promise<AdminRestaurantDetail | null> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.restaurants, tags.restaurant(id));

  const row = (await allRows()).find((r) => r.id === id);
  if (!row) return null;
  const owner = await prisma.user.findFirst({ where: { restaurant: { id } }, select: { name: true } });
  // topLanguage and scans30d are filled in by getRestaurantDetail (live numbers).
  return { ...row, ownerName: owner?.name ?? "", topLanguage: null };
}
