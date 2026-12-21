"use server";

import { updateTag } from "next/cache";
import { after } from "next/server";
import {
  ALLERGENS,
  DIET_TAGS,
  WEEKDAYS,
  type Allergen,
  type DayHours,
  type DietTag,
  type MenuDisplaySettings,
  type SpiceLevel,
} from "@/lib/domain/types";
import { deriveAreaLabel } from "@/lib/area-label";
import { restaurantNameError } from "@/lib/domain/restaurant-name";
import { isSupportedLanguage } from "@/lib/i18n/languages";
import { prisma } from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma/client";
import { DEMO_OWNER_RESTAURANT_ID, getOwnerSession } from "./owner";
import { tags } from "./tags";
import { getOwnerT } from "@/lib/i18n/owner/server";
import type { OwnerT } from "@/lib/i18n/owner";
import { translationBlocked } from "@/lib/rate-limit";
import { discardImage, discardRestaurantImages, saveImage } from "@/lib/storage";
import { translateRestaurant } from "@/lib/translate";

/**
 * Owner mutations. Each checks ownership through the session, writes, then
 * expires that restaurant's cache so the owner panel and the guest menu both
 * show the change. Validation errors come back as `{ ok: false, error }`
 * (Korean, shown inline); they never throw.
 *
 * Saving a dish, category or restaurant info starts a batched translation of
 * the restaurant's outstanding items after the response (lib/translate,
 * through after()), unless the translation limits say to wait: the save still
 * goes through and `notice` tells the owner when translation can run again.
 */

export type ActionResult<T = undefined> =
  | ({ ok: true; notice?: string } & (T extends undefined ? object : { data: T }))
  | { ok: false; error: string };

const fail = (error: string) => ({ ok: false as const, error });

/** The signed-in owner's restaurant id (session lookup later). */
async function ownRestaurantId(): Promise<string> {
  const { restaurant } = await getOwnerSession();
  return restaurant.id;
}

/** The dish, only if it belongs to this restaurant. */
async function ownedDish(restaurantId: string, dishId: string) {
  return prisma.dish.findFirst({ where: { id: dishId, category: { restaurantId } } });
}

/**
 * Translate the restaurant's outstanding items after the response, unless this
 * owner or restaurant has used up its translation runs (lib/rate-limit.ts).
 * Then nothing is sent to Gemini and the owner gets a notice; the saved text
 * stays, and the next run after the wait translates it. Never fails the save.
 */
async function translateLater(t: OwnerT, userId: string, restaurantId: string): Promise<string | undefined> {
  let wait: number | null = null;
  try {
    wait = await translationBlocked(userId, restaurantId);
  } catch (e) {
    // The run counts again before calling Gemini, so going ahead here is safe.
    console.warn("[translate] could not check the translation limit:", e instanceof Error ? e.message : e);
  }
  if (wait) {
    const hours = Math.ceil(wait / 3600);
    return wait > 3600
      ? t("translate.limitedHours", { n: hours })
      : t("translate.limitedMinutes", { n: Math.max(1, Math.ceil(wait / 60)) });
  }
  after(() => translateRestaurant(restaurantId, { ownerId: userId }));
  return undefined;
}

/** Mark the menu as changed and expire every cache that shows it. */
async function touchMenu(restaurantId: string) {
  await prisma.restaurant.update({ where: { id: restaurantId }, data: { menuUpdatedAt: new Date() } });
  updateTag(tags.restaurant(restaurantId));
  updateTag(tags.restaurants);
}

/** A storage outage must not crash the action: log it and report "couldn't save" (undefined). */
function logStorageError(e: unknown): undefined {
  console.error("[storage] upload failed:", e instanceof Error ? e.message : e);
  return undefined;
}

// ── Dishes ─────────────────────────────────────────────────────────────

/** Sold-out switch in the dish list. Saves immediately. */
export async function setDishAvailability(dishId: string, isAvailable: boolean): Promise<ActionResult> {
  const t = await getOwnerT();
  const rid = await ownRestaurantId();
  if (!(await ownedDish(rid, dishId))) return fail(t("err.dishNotFound"));
  await prisma.dish.update({ where: { id: dishId }, data: { isAvailable } });
  await touchMenu(rid);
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
  const t = await getOwnerT();
  const { user, restaurant } = await getOwnerSession();
  const rid = restaurant.id;

  const name = input.name.trim();
  if (!name) return fail(t("err.dishNameRequired"));
  if (name.length > 60) return fail(t("err.dishNameTooLong"));
  if (!Number.isInteger(input.price) || input.price < 0 || input.price > 10_000_000) {
    return fail(t("err.price"));
  }
  const category = await prisma.category.findFirst({ where: { id: input.categoryId, restaurantId: rid } });
  if (!category) return fail(t("err.pickCategory"));
  if (![0, 1, 2, 3].includes(input.spiceLevel)) return fail(t("err.spice"));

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

  let id: string;
  if (dishId) {
    const dish = await ownedDish(rid, dishId);
    if (!dish) return fail(t("err.dishNotFound"));
    // Translations are kept when the text changes: guests keep seeing the old one
    // until background translation replaces it (or removes it if it can't), not the original.
    // Only those without a fingerprint ("" = hand-written or older) go now, since
    // nothing can tell later that they no longer match the text.
    const textChanged = dish.name !== name || dish.description !== fields.description;
    await prisma.$transaction([
      prisma.dish.update({
        where: { id: dishId },
        data: {
          ...fields,
          // Moving category: go to the end of the new one.
          ...(dish.categoryId !== fields.categoryId ? { sortOrder: await nextSortOrder(fields.categoryId) } : {}),
        },
      }),
      ...(textChanged ? [prisma.dishTranslation.deleteMany({ where: { dishId, sourceHash: "" } })] : []),
    ]);
    id = dishId;
  } else {
    const created = await prisma.dish.create({
      data: { ...fields, sortOrder: await nextSortOrder(fields.categoryId) },
    });
    id = created.id;
  }

  await touchMenu(rid);
  // Translate all outstanding items in one batch after the response, so saving doesn't wait.
  const notice = await translateLater(t, user.id, rid);
  return { ok: true, notice, data: { id } };
}

async function nextSortOrder(categoryId: string): Promise<number> {
  const max = await prisma.dish.aggregate({ where: { categoryId }, _max: { sortOrder: true } });
  return (max._max.sortOrder ?? -1) + 1;
}

/** "메뉴 삭제" (after confirm). */
export async function deleteDish(dishId: string): Promise<ActionResult> {
  const t = await getOwnerT();
  const rid = await ownRestaurantId();
  const dish = await ownedDish(rid, dishId);
  if (!dish) return fail(t("err.dishNotFound"));
  await prisma.dish.delete({ where: { id: dishId } }); // translations cascade
  await touchMenu(rid);
  after(() => discardImage(dish.photoUrl));
  return { ok: true };
}

/** Drag to reorder within one category. `orderedIds` = that category's dishes in the new order. */
export async function reorderDishes(categoryId: string, orderedIds: string[]): Promise<ActionResult> {
  const t = await getOwnerT();
  const rid = await ownRestaurantId();
  const category = await prisma.category.findFirst({ where: { id: categoryId, restaurantId: rid } });
  if (!category) return fail(t("err.categoryNotFound"));
  await prisma.$transaction(
    orderedIds.map((id, i) => prisma.dish.updateMany({ where: { id, categoryId }, data: { sortOrder: i } })),
  );
  await touchMenu(rid);
  return { ok: true };
}

/** "사진 변경". `dataUrl` is a resized JPEG from the browser; real storage comes later. */
export async function setDishPhoto(dishId: string, dataUrl: string): Promise<ActionResult> {
  const t = await getOwnerT();
  const rid = await ownRestaurantId();
  const dish = await ownedDish(rid, dishId);
  if (!dish) return fail(t("err.dishNotFound"));
  const url = await saveImage(rid, `dish-${dishId}`, dataUrl).catch(logStorageError);
  if (url === null) return fail(t("err.photoInvalid"));
  if (url === undefined) return fail(t("err.photoSaveFailed"));
  await prisma.dish.update({ where: { id: dishId }, data: { photoUrl: url } });
  await touchMenu(rid);
  after(() => discardImage(dish.photoUrl));
  return { ok: true };
}

// ── Categories ─────────────────────────────────────────────────────────

export async function createCategory(name: string): Promise<ActionResult<{ id: string }>> {
  const t = await getOwnerT();
  const { user, restaurant } = await getOwnerSession();
  const rid = restaurant.id;
  const clean = name.trim();
  if (!clean) return fail(t("err.categoryNameRequired"));
  if (clean.length > 30) return fail(t("err.categoryNameTooLong"));
  if (await prisma.category.findFirst({ where: { restaurantId: rid, name: clean } })) {
    return fail(t("err.categoryExists"));
  }
  const max = await prisma.category.aggregate({ where: { restaurantId: rid }, _max: { sortOrder: true } });
  const created = await prisma.category.create({
    data: { restaurantId: rid, name: clean, sortOrder: (max._max.sortOrder ?? -1) + 1 },
  });
  await touchMenu(rid);
  const notice = await translateLater(t, user.id, rid);
  return { ok: true, notice, data: { id: created.id } };
}

export async function reorderCategories(orderedIds: string[]): Promise<ActionResult> {
  const rid = await ownRestaurantId();
  await prisma.$transaction(
    orderedIds.map((id, i) => prisma.category.updateMany({ where: { id, restaurantId: rid }, data: { sortOrder: i } })),
  );
  await touchMenu(rid);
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
  const t = await getOwnerT();
  const { user, restaurant } = await getOwnerSession();
  const rid = restaurant.id;
  const name = input.name.trim();
  const nameError = restaurantNameError(name);
  if (nameError) return fail(t(nameError));
  if (!isSupportedLanguage(input.menuLanguage)) return fail(t("err.menuLanguage"));
  if (input.phone && !/^[0-9+\-\s()]{6,20}$/.test(input.phone.trim())) {
    return fail(t("err.phone"));
  }

  const hours: DayHours[] = [];
  for (const day of WEEKDAYS) {
    const h = input.hours.find((x) => x.day === day);
    if (!h) return fail(t("err.hours"));
    if (!TIME.test(h.opens) || !TIME.test(h.closes)) return fail(t("err.hours"));
    if (h.isOpen && h.opens >= h.closes) return fail(t("err.hoursOrder"));
    hours.push({ day, isOpen: h.isOpen, opens: h.opens, closes: h.closes });
  }
  const b = input.breakTime;
  if (b && (!TIME.test(b.start) || !TIME.test(b.end) || b.start >= b.end)) {
    return fail(t("err.breakTime"));
  }

  const address = input.address.trim();
  const areaLabel = deriveAreaLabel(address);
  await prisma.restaurant.update({
    where: { id: rid },
    data: {
      name,
      cuisine: input.cuisine.trim(),
      phone: input.phone.trim(),
      address,
      ...(areaLabel ? { areaLabel } : {}),
      menuLanguage: input.menuLanguage,
      hours: hours as unknown as Prisma.InputJsonValue,
      breakTime: b ? { start: b.start, end: b.end } : Prisma.DbNull,
    },
  });
  updateTag(tags.restaurant(rid));
  updateTag(tags.restaurants);
  // New name or area → new Latin version; new menu language → the old one now needs translations.
  const notice = await translateLater(t, user.id, rid);
  return { ok: true, notice };
}

export async function setRestaurantImage(kind: "cover" | "logo", dataUrl: string): Promise<ActionResult> {
  const t = await getOwnerT();
  const rid = await ownRestaurantId();
  const url = await saveImage(rid, kind, dataUrl).catch(logStorageError);
  if (url === null) return fail(t("err.imageInvalid"));
  if (url === undefined) return fail(t("err.imageSaveFailed"));
  const before = await prisma.restaurant.findUniqueOrThrow({ where: { id: rid }, select: { coverUrl: true, logoUrl: true } });
  await prisma.restaurant.update({
    where: { id: rid },
    data: kind === "cover" ? { coverUrl: url } : { logoUrl: url },
  });
  updateTag(tags.restaurant(rid));
  after(() => discardImage(kind === "cover" ? before.coverUrl : before.logoUrl));
  return { ok: true };
}

// ── Settings (E) ───────────────────────────────────────────────────────

export async function updateDisplaySettings(patch: Partial<MenuDisplaySettings>): Promise<ActionResult> {
  const rid = await ownRestaurantId();
  const keys: (keyof MenuDisplaySettings)[] = [
    "showPhotos",
    "showDietTags",
    "showAllergens",
    "showSpiceLevel",
    "showSoldOut",
  ];
  const data: Partial<MenuDisplaySettings> = {};
  for (const k of keys) {
    if (typeof patch[k] === "boolean") data[k] = patch[k];
  }
  await prisma.restaurant.update({ where: { id: rid }, data });
  updateTag(tags.restaurant(rid));
  return { ok: true };
}

export async function setWeeklyReport(on: boolean): Promise<ActionResult> {
  const rid = await ownRestaurantId();
  await prisma.restaurant.update({ where: { id: rid }, data: { weeklyReport: on } });
  updateTag(tags.restaurant(rid));
  return { ok: true };
}

export async function updateOwnerName(name: string): Promise<ActionResult> {
  const t = await getOwnerT();
  const { user, restaurant } = await getOwnerSession();
  const clean = name.trim();
  if (!clean) return fail(t("err.nameRequired"));
  if (clean.length > 30) return fail(t("err.nameTooLong"));
  await prisma.user.update({ where: { id: user.id }, data: { name: clean } });
  updateTag(tags.restaurant(restaurant.id));
  return { ok: true };
}

/**
 * "매장 삭제": deletes the owner's account, which cascades to the restaurant,
 * its menu and its sessions (so they are signed out). The client then goes
 * to sign-up. The demo restaurant is kept.
 */
export async function deleteRestaurant(): Promise<ActionResult> {
  const t = await getOwnerT();
  const { user, restaurant } = await getOwnerSession();
  if (restaurant.id === DEMO_OWNER_RESTAURANT_ID) return fail(t("err.demoDelete"));
  await prisma.user.delete({ where: { id: user.id } });
  updateTag(tags.restaurant(restaurant.id));
  updateTag(tags.restaurants);
  after(() => discardRestaurantImages(restaurant.id));
  return { ok: true };
}
