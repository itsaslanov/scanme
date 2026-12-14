import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type {
  Allergen,
  DayHours,
  DietTag,
  Dish,
  LanguageCode,
  Restaurant,
  SpiceLevel,
} from "@/lib/domain/types";
import { prisma } from "@/lib/db";
import { toDish, toRestaurant } from "./mappers";
import { popularDishIdsForGuests } from "./analytics";
import { DEMO_OWNER_RESTAURANT_ID } from "./owner";
import { getPlatformSettings } from "./platform";
import { tags } from "./tags";

/**
 * Guest app reads. Everything returned is ready to render in the guest's
 * language: translation fallback, Chef's picks, the sold-out rule and the
 * owner's display settings are all applied here, not in components.
 */

// ── View types ───────────────────────────────────────────────────────────

export interface GuestRestaurant {
  id: string;
  slug: string;
  /** In the guest's language (romanized name for foreign guests). */
  name: string;
  /** In the menu language, e.g. "한옥 키친". */
  originalName: string;
  areaLabel: string;
  menuLanguage: LanguageCode;
  hours: DayHours[];
  breakTime: Restaurant["breakTime"];
}

export interface GuestDish {
  id: string;
  /** Translated name, or the original if not translated yet. */
  name: string;
  /** Menu-language name, shown under the translated one. */
  originalName: string;
  /** Short meaning, e.g. "Grilled pork belly". Empty if none. */
  gloss: string;
  description: string;
  /** KRW, integer. */
  price: number;
  /** null when there is no photo or the owner hides photos. */
  photoUrl: string | null;
  isSignature: boolean;
  /**
   * Guests add it to their order most ("Popular"). Set by withPopularBadges,
   * which is cached apart from the menu; false straight from getGuestMenu.
   */
  isPopular: boolean;
  /** false = sold out (only present when the owner shows sold-out dishes). */
  isAvailable: boolean;
  /** null when the owner hides spice levels. */
  spiceLevel: SpiceLevel | null;
  /** Empty when the owner hides diet tags. */
  dietTags: DietTag[];
  /** Empty when the owner hides allergens. */
  allergens: Allergen[];
  ingredients: string[];
}

export type GuestSection =
  | { id: "chefs-picks"; kind: "chefs-picks"; dishes: GuestDish[] }
  | { id: string; kind: "category"; name: string; dishes: GuestDish[] };

export interface GuestMenu {
  restaurant: GuestRestaurant;
  /** Chef's picks first (if any), then categories in owner order; empty sections dropped. */
  sections: GuestSection[];
  /** Every dish once, by id. The cart resolves names and prices from here. */
  dishesById: Record<string, GuestDish>;
}

/** What a guest route must show before the page itself. */
export type GuestGate = "ok" | "not-found" | "suspended" | "maintenance";

// ── Reads ────────────────────────────────────────────────────────────────

function toGuestRestaurant(r: Restaurant, lang: LanguageCode): GuestRestaurant {
  const native = lang === r.menuLanguage;
  return {
    id: r.id,
    slug: r.slug,
    name: native ? r.name : r.latinName,
    originalName: r.name,
    areaLabel: native ? r.areaLabel : r.latinAreaLabel,
    menuLanguage: r.menuLanguage,
    hours: r.hours,
    breakTime: r.breakTime,
  };
}

/** Decides whether a guest route renders, and if not, which screen (08 / 09 / 404). */
export async function getGuestGate(slug: string): Promise<GuestGate> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.platform, tags.restaurants);

  if ((await getPlatformSettings()).maintenanceMode) return "maintenance";
  const r = await prisma.restaurant.findUnique({ where: { slug }, select: { id: true, status: true } });
  if (!r) return "not-found";
  cacheTag(tags.restaurant(r.id));
  return r.status === "suspended" ? "suspended" : "ok";
}

export async function getGuestRestaurant(slug: string, lang: LanguageCode): Promise<GuestRestaurant | null> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.restaurants);

  const row = await prisma.restaurant.findUnique({ where: { slug } });
  if (!row) return null;
  cacheTag(tags.restaurant(row.id));
  return toGuestRestaurant(toRestaurant(row), lang);
}

export async function getGuestMenu(slug: string, lang: LanguageCode): Promise<GuestMenu | null> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.restaurants);

  const row = await prisma.restaurant.findUnique({
    where: { slug },
    include: {
      categories: {
        orderBy: { sortOrder: "asc" },
        include: {
          translations: { where: { language: lang } },
          dishes: { orderBy: { sortOrder: "asc" }, include: { translations: { where: { language: lang } } } },
        },
      },
    },
  });
  if (!row || row.status !== "active") return null;
  cacheTag(tags.restaurant(row.id));

  const r = toRestaurant(row);
  const native = lang === r.menuLanguage;
  const { display } = r;

  const toGuestDish = (d: Dish, tr?: { name: string; gloss: string; description: string; ingredients: string[] }): GuestDish => ({
    id: d.id,
    name: tr?.name || d.name,
    originalName: d.name,
    gloss: tr?.gloss ?? "",
    description: tr?.description || d.description,
    price: d.price,
    photoUrl: display.showPhotos ? d.photoUrl : null,
    isSignature: d.isSignature,
    isPopular: false,
    isAvailable: d.isAvailable,
    spiceLevel: display.showSpiceLevel ? d.spiceLevel : null,
    dietTags: display.showDietTags ? d.dietTags : [],
    allergens: display.showAllergens ? d.allergens : [],
    ingredients: tr?.ingredients.length ? tr.ingredients : d.ingredients,
  });

  const dishesById: Record<string, GuestDish> = {};
  const categorySections: GuestSection[] = [];
  const signature: GuestDish[] = [];

  for (const c of row.categories) {
    const dishes: GuestDish[] = [];
    for (const dr of c.dishes) {
      const d = toDish(dr);
      if (!d.isAvailable && !display.showSoldOut) continue;
      const gd = toGuestDish(d, native ? undefined : dr.translations[0]);
      dishesById[gd.id] = gd;
      dishes.push(gd);
      if (gd.isSignature) signature.push(gd);
    }
    if (dishes.length === 0) continue;
    const ct = native ? undefined : c.translations[0];
    categorySections.push({ id: c.id, kind: "category", name: ct?.name || c.name, dishes });
  }

  const sections: GuestSection[] = signature.length
    ? [{ id: "chefs-picks", kind: "chefs-picks", dishes: signature }, ...categorySections]
    : categorySections;

  return { restaurant: toGuestRestaurant(r, lang), sections, dishesById };
}

/**
 * The menu with "Popular" badges (lib/data/analytics.ts). Kept out of
 * getGuestMenu, which is cached until the owner edits: popularity is cached
 * for an hour, and an explicit outer cache lifetime would freeze it. Sold-out
 * dishes don't get the badge.
 */
export async function withPopularBadges(menu: GuestMenu): Promise<GuestMenu> {
  const ids = new Set(await popularDishIdsForGuests(menu.restaurant.id));
  if (ids.size === 0) return menu;
  const mark = (d: GuestDish): GuestDish => (ids.has(d.id) && d.isAvailable ? { ...d, isPopular: true } : d);
  return {
    ...menu,
    sections: menu.sections.map((s) => ({ ...s, dishes: s.dishes.map(mark) })),
    dishesById: Object.fromEntries(Object.entries(menu.dishesById).map(([id, d]) => [id, mark(d)])),
  };
}

// ── QR directory (/qr) ───────────────────────────────────────────────────

export interface QrDirectoryEntry {
  slug: string;
  /** Latin name, as on the printed table card ("Hanok Kitchen"). */
  name: string;
  /** In the menu language ("한옥 키친"). */
  originalName: string;
  /** For foreign guests ("Seomyeon, Busan"). */
  areaLabel: string;
  dishCount: number;
}

/**
 * Every restaurant guests can open right now (suspended ones left out): the
 * demo restaurant (Hanok Kitchen) first, then the rest oldest first. The /qr
 * test page shows their table cards. Cached until a restaurant changes
 * (sign-up, rename, suspend, delete).
 */
export async function getQrDirectory(): Promise<QrDirectoryEntry[]> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.restaurants);

  const rows = await prisma.restaurant.findMany({
    where: { status: "active" },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      slug: true,
      name: true,
      latinName: true,
      latinAreaLabel: true,
      categories: { select: { _count: { select: { dishes: true } } } },
    },
  });
  // By id, not name: the demo restaurant stays first even if it is renamed.
  const demoFirst = [
    ...rows.filter((r) => r.id === DEMO_OWNER_RESTAURANT_ID),
    ...rows.filter((r) => r.id !== DEMO_OWNER_RESTAURANT_ID),
  ];
  return demoFirst.map((r) => ({
    slug: r.slug,
    name: r.latinName || r.name,
    originalName: r.name,
    areaLabel: r.latinAreaLabel,
    dishCount: r.categories.reduce((n, c) => n + c._count.dishes, 0),
  }));
}
