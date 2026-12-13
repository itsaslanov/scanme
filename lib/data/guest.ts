import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type {
  Allergen,
  DayHours,
  DietTag,
  Dish,
  LanguageCode,
  Restaurant,
  RestaurantStatus,
  SpiceLevel,
} from "@/lib/domain/types";
import { db } from "./store";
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

function findBySlug(slug: string): Restaurant | undefined {
  return db.restaurants.find((r) => r.slug === slug);
}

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

  if (db.platform.maintenanceMode) return "maintenance";
  const r = findBySlug(slug);
  if (!r) return "not-found";
  cacheTag(tags.restaurant(r.id));
  const status: RestaurantStatus = r.status;
  return status === "suspended" ? "suspended" : "ok";
}

export async function getGuestRestaurant(
  slug: string,
  lang: LanguageCode,
): Promise<GuestRestaurant | null> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.restaurants);

  const r = findBySlug(slug);
  if (!r) return null;
  cacheTag(tags.restaurant(r.id));
  return toGuestRestaurant(r, lang);
}

export async function getGuestMenu(
  slug: string,
  lang: LanguageCode,
): Promise<GuestMenu | null> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.restaurants);

  const r = findBySlug(slug);
  if (!r || r.status !== "active") return null;
  cacheTag(tags.restaurant(r.id));

  const native = lang === r.menuLanguage;
  const { display } = r;

  const categories = db.categories
    .filter((c) => c.restaurantId === r.id)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const categoryIds = new Set(categories.map((c) => c.id));

  const toGuestDish = (d: Dish): GuestDish => {
    const tr = native
      ? undefined
      : db.dishTranslations.find((t) => t.dishId === d.id && t.language === lang);
    return {
      id: d.id,
      name: tr?.name || d.name,
      originalName: d.name,
      gloss: tr?.gloss ?? "",
      description: tr?.description || d.description,
      price: d.price,
      photoUrl: display.showPhotos ? d.photoUrl : null,
      isSignature: d.isSignature,
      isAvailable: d.isAvailable,
      spiceLevel: display.showSpiceLevel ? d.spiceLevel : null,
      dietTags: display.showDietTags ? d.dietTags : [],
      allergens: display.showAllergens ? d.allergens : [],
      ingredients: tr?.ingredients.length ? tr.ingredients : d.ingredients,
    };
  };

  const visible = db.dishes
    .filter((d) => categoryIds.has(d.categoryId))
    .filter((d) => d.isAvailable || display.showSoldOut)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const dishesById: Record<string, GuestDish> = {};
  for (const d of visible) dishesById[d.id] = toGuestDish(d);

  const sections: GuestSection[] = [];

  const signature = visible.filter((d) => d.isSignature);
  if (signature.length > 0) {
    sections.push({
      id: "chefs-picks",
      kind: "chefs-picks",
      dishes: signature.map((d) => dishesById[d.id]),
    });
  }

  for (const c of categories) {
    const dishes = visible.filter((d) => d.categoryId === c.id);
    if (dishes.length === 0) continue;
    const ct = native
      ? undefined
      : db.categoryTranslations.find((t) => t.categoryId === c.id && t.language === lang);
    sections.push({
      id: c.id,
      kind: "category",
      name: ct?.name || c.name,
      dishes: dishes.map((d) => dishesById[d.id]),
    });
  }

  return { restaurant: toGuestRestaurant(r, lang), sections, dishesById };
}
