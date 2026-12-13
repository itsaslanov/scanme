"use server";

import { updateTag } from "next/cache";
import {
  ALLERGENS,
  DIET_TAGS,
  WEEKDAYS,
  type Allergen,
  type DayHours,
  type DietTag,
  type Dish,
  type MenuDisplaySettings,
  type Restaurant,
  type SpiceLevel,
} from "@/lib/domain/types";
import { deriveAreaLabel } from "@/lib/area-label";
import { isSupportedLanguage } from "@/lib/i18n/languages";
import { getOwnerSession } from "./owner";
import { db } from "./store";
import { tags } from "./tags";

/**
 * Owner mutations. Each checks ownership through the session, writes, then
 * expires that restaurant's cache so the owner panel and the guest menu both
 * show the change. Validation errors come back as `{ ok: false, error }`
 * (Korean, shown inline); they never throw.
 *
 * Later: translating name/description into guest languages (Azure →
 * DishTranslation) happens in saveDish.
 */

export type ActionResult<T = undefined> =
  | ({ ok: true } & (T extends undefined ? object : { data: T }))
  | { ok: false; error: string };

const fail = (error: string) => ({ ok: false as const, error });

async function ownRestaurant(): Promise<Restaurant> {
  const { restaurant } = await getOwnerSession();
  const live = db.restaurants.find((r) => r.id === restaurant.id);
  if (!live) throw new Error("Restaurant not found");
  return live;
}

function ownedDish(restaurant: Restaurant, dishId: string): Dish | undefined {
  const dish = db.dishes.find((d) => d.id === dishId);
  const category = dish && db.categories.find((c) => c.id === dish.categoryId);
  return category?.restaurantId === restaurant.id ? dish : undefined;
}

function touchMenu(r: Restaurant) {
  r.menuUpdatedAt = new Date().toISOString();
  updateTag(tags.restaurant(r.id));
  updateTag(tags.restaurants);
}

const DATA_URL = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
const MAX_IMAGE_CHARS = 1_400_000; // ~1 MB image

function validImage(dataUrl: string): boolean {
  return dataUrl.length <= MAX_IMAGE_CHARS && DATA_URL.test(dataUrl);
}

// ── Dishes ─────────────────────────────────────────────────────────────

/** Sold-out switch in the dish list. Saves immediately. */
export async function setDishAvailability(dishId: string, isAvailable: boolean): Promise<ActionResult> {
  const r = await ownRestaurant();
  const dish = ownedDish(r, dishId);
  if (!dish) return fail("메뉴를 찾을 수 없어요.");
  dish.isAvailable = isAvailable;
  touchMenu(r);
  return { ok: true };
}

export interface DishInput {
  name: string;
  description: string;
  price: number;
  categoryId: string;
  isSignature: boolean;
  spiceLevel: SpiceLevel;
  dietTags: DietTag[];
  allergens: Allergen[];
}

/** "저장하기" in the edit panel. `dishId` null = new dish ("메뉴 추가"). */
export async function saveDish(
  dishId: string | null,
  input: DishInput,
): Promise<ActionResult<{ id: string }>> {
  const r = await ownRestaurant();

  const name = input.name.trim();
  if (!name) return fail("메뉴 이름을 입력해 주세요.");
  if (name.length > 60) return fail("메뉴 이름은 60자 이내로 입력해 주세요.");
  if (!Number.isInteger(input.price) || input.price < 0 || input.price > 10_000_000) {
    return fail("가격을 확인해 주세요.");
  }
  const category = db.categories.find((c) => c.id === input.categoryId);
  if (category?.restaurantId !== r.id) return fail("카테고리를 선택해 주세요.");
  if (![0, 1, 2, 3].includes(input.spiceLevel)) return fail("맵기를 확인해 주세요.");

  const fields = {
    name,
    description: input.description.trim().slice(0, 500),
    price: input.price,
    categoryId: input.categoryId,
    isSignature: input.isSignature,
    spiceLevel: input.spiceLevel,
    dietTags: input.dietTags.filter((t) => (DIET_TAGS as readonly string[]).includes(t)),
    allergens: input.allergens.filter((a) => (ALLERGENS as readonly string[]).includes(a)),
  };

  let dish: Dish | undefined;
  if (dishId) {
    dish = ownedDish(r, dishId);
    if (!dish) return fail("메뉴를 찾을 수 없어요.");
    if (dish.categoryId !== fields.categoryId) {
      // Moving category: go to the end of the new one.
      dish.sortOrder = nextSortOrder(fields.categoryId);
    }
    Object.assign(dish, fields);
    // The original changed, so existing translations are stale until re-translated.
    if (dish.name !== name) {
      db.dishTranslations = db.dishTranslations.filter((t) => t.dishId !== dish!.id);
    }
  } else {
    dish = {
      id: `dish_${crypto.randomUUID()}`,
      photoUrl: null,
      isAvailable: true,
      ingredients: [],
      sortOrder: nextSortOrder(fields.categoryId),
      ...fields,
    };
    db.dishes.push(dish);
  }

  touchMenu(r);
  return { ok: true, data: { id: dish.id } };
}

function nextSortOrder(categoryId: string): number {
  const orders = db.dishes.filter((d) => d.categoryId === categoryId).map((d) => d.sortOrder);
  return orders.length ? Math.max(...orders) + 1 : 0;
}

/** "메뉴 삭제" (after confirm). */
export async function deleteDish(dishId: string): Promise<ActionResult> {
  const r = await ownRestaurant();
  if (!ownedDish(r, dishId)) return fail("메뉴를 찾을 수 없어요.");
  db.dishes = db.dishes.filter((d) => d.id !== dishId);
  db.dishTranslations = db.dishTranslations.filter((t) => t.dishId !== dishId);
  touchMenu(r);
  return { ok: true };
}

/** Drag to reorder within one category. `orderedIds` = that category's dishes in the new order. */
export async function reorderDishes(categoryId: string, orderedIds: string[]): Promise<ActionResult> {
  const r = await ownRestaurant();
  const category = db.categories.find((c) => c.id === categoryId);
  if (category?.restaurantId !== r.id) return fail("카테고리를 찾을 수 없어요.");
  orderedIds.forEach((id, i) => {
    const dish = db.dishes.find((d) => d.id === id && d.categoryId === categoryId);
    if (dish) dish.sortOrder = i;
  });
  touchMenu(r);
  return { ok: true };
}

/** "사진 변경". `dataUrl` is a resized JPEG from the browser; real storage comes later. */
export async function setDishPhoto(dishId: string, dataUrl: string): Promise<ActionResult> {
  const r = await ownRestaurant();
  const dish = ownedDish(r, dishId);
  if (!dish) return fail("메뉴를 찾을 수 없어요.");
  if (!validImage(dataUrl)) return fail("사진을 올릴 수 없어요. 다른 사진을 선택해 주세요.");
  dish.photoUrl = dataUrl;
  touchMenu(r);
  return { ok: true };
}

// ── Categories ─────────────────────────────────────────────────────────

export async function createCategory(name: string): Promise<ActionResult<{ id: string }>> {
  const r = await ownRestaurant();
  const clean = name.trim();
  if (!clean) return fail("카테고리 이름을 입력해 주세요.");
  if (clean.length > 30) return fail("카테고리 이름은 30자 이내로 입력해 주세요.");
  const mine = db.categories.filter((c) => c.restaurantId === r.id);
  if (mine.some((c) => c.name === clean)) return fail("이미 있는 카테고리예요.");
  const id = `cat_${crypto.randomUUID()}`;
  db.categories.push({
    id,
    restaurantId: r.id,
    name: clean,
    sortOrder: mine.length ? Math.max(...mine.map((c) => c.sortOrder)) + 1 : 0,
  });
  touchMenu(r);
  return { ok: true, data: { id } };
}

export async function reorderCategories(orderedIds: string[]): Promise<ActionResult> {
  const r = await ownRestaurant();
  orderedIds.forEach((id, i) => {
    const c = db.categories.find((x) => x.id === id && x.restaurantId === r.id);
    if (c) c.sortOrder = i;
  });
  touchMenu(r);
  return { ok: true };
}

// ── Restaurant info (D) ────────────────────────────────────────────────

export interface RestaurantInfoInput {
  name: string;
  cuisine: string;
  phone: string;
  address: string;
  menuLanguage: string;
  hours: DayHours[];
  breakTime: { start: string; end: string } | null;
}

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export async function updateRestaurantInfo(input: RestaurantInfoInput): Promise<ActionResult> {
  const r = await ownRestaurant();
  const name = input.name.trim();
  if (!name) return fail("매장 이름을 입력해 주세요.");
  if (!isSupportedLanguage(input.menuLanguage)) return fail("메뉴 언어를 선택해 주세요.");
  if (input.phone && !/^[0-9+\-\s()]{6,20}$/.test(input.phone.trim())) {
    return fail("전화번호를 확인해 주세요.");
  }

  const hours: DayHours[] = [];
  for (const day of WEEKDAYS) {
    const h = input.hours.find((x) => x.day === day);
    if (!h) return fail("영업시간을 확인해 주세요.");
    if (!TIME.test(h.opens) || !TIME.test(h.closes)) return fail("영업시간을 확인해 주세요.");
    if (h.isOpen && h.opens >= h.closes) return fail("마감 시간은 시작 시간보다 늦어야 해요.");
    hours.push({ day, isOpen: h.isOpen, opens: h.opens, closes: h.closes });
  }
  const b = input.breakTime;
  if (b && (!TIME.test(b.start) || !TIME.test(b.end) || b.start >= b.end)) {
    return fail("브레이크 타임을 확인해 주세요.");
  }

  const address = input.address.trim();
  Object.assign(r, {
    name,
    cuisine: input.cuisine.trim(),
    phone: input.phone.trim(),
    address,
    areaLabel: deriveAreaLabel(address) || r.areaLabel,
    menuLanguage: input.menuLanguage,
    hours,
    breakTime: b ? { start: b.start, end: b.end } : null,
  });
  updateTag(tags.restaurant(r.id));
  updateTag(tags.restaurants);
  return { ok: true };
}

export async function setRestaurantImage(kind: "cover" | "logo", dataUrl: string): Promise<ActionResult> {
  const r = await ownRestaurant();
  if (!validImage(dataUrl)) return fail("이미지를 올릴 수 없어요. 다른 파일을 선택해 주세요.");
  if (kind === "cover") r.coverUrl = dataUrl;
  else r.logoUrl = dataUrl;
  updateTag(tags.restaurant(r.id));
  return { ok: true };
}

// ── Settings (E) ───────────────────────────────────────────────────────

export async function updateDisplaySettings(patch: Partial<MenuDisplaySettings>): Promise<ActionResult> {
  const r = await ownRestaurant();
  const keys: (keyof MenuDisplaySettings)[] = [
    "showPhotos",
    "showDietTags",
    "showAllergens",
    "showSpiceLevel",
    "showSoldOut",
  ];
  for (const k of keys) {
    if (typeof patch[k] === "boolean") r.display[k] = patch[k];
  }
  updateTag(tags.restaurant(r.id));
  return { ok: true };
}

export async function setWeeklyReport(on: boolean): Promise<ActionResult> {
  const r = await ownRestaurant();
  r.weeklyReport = on;
  updateTag(tags.restaurant(r.id));
  return { ok: true };
}

export async function updateOwnerName(name: string): Promise<ActionResult> {
  const r = await ownRestaurant();
  const clean = name.trim();
  if (!clean) return fail("이름을 입력해 주세요.");
  if (clean.length > 30) return fail("이름은 30자 이내로 입력해 주세요.");
  const user = db.users.find((u) => u.id === r.ownerId);
  if (!user) return fail("계정을 찾을 수 없어요.");
  user.name = clean;
  updateTag(tags.restaurant(r.id));
  return { ok: true };
}

/** "매장 삭제". Disabled in the demo: deleting the only signed-in restaurant would break the panel. */
export async function deleteRestaurant(): Promise<ActionResult> {
  await ownRestaurant();
  return fail("데모에서는 매장을 삭제할 수 없어요.");
}
