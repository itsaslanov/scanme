"use server";

import { updateTag } from "next/cache";
import {
  ALLERGENS,
  DIET_TAGS,
  type Allergen,
  type DietTag,
  type Dish,
  type SpiceLevel,
} from "@/lib/domain/types";
import { getOwnerSession } from "./owner";
import { db } from "./store";
import { tags } from "./tags";

/**
 * Owner mutations. Each one checks the dish belongs to the signed-in owner's
 * restaurant, writes, then expires that restaurant's cache so both the owner
 * panel and the guest menu show the change.
 *
 * Translation of name/description into guest languages happens here later
 * (Azure Translator → DishTranslation).
 */

async function ownedDish(dishId: string): Promise<{ dish: Dish; restaurantId: string }> {
  const { restaurant } = await getOwnerSession();
  const dish = db.dishes.find((d) => d.id === dishId);
  const category = dish && db.categories.find((c) => c.id === dish.categoryId);
  if (!dish || category?.restaurantId !== restaurant.id) {
    throw new Error("Dish not found");
  }
  return { dish, restaurantId: restaurant.id };
}

/** Sold-out switch in the dish list. Saves immediately. */
export async function setDishAvailability(dishId: string, isAvailable: boolean) {
  const { dish, restaurantId } = await ownedDish(dishId);
  dish.isAvailable = isAvailable;
  updateTag(tags.restaurant(restaurantId));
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

/** "저장하기" in the edit panel. */
export async function updateDish(dishId: string, input: DishInput) {
  const { dish, restaurantId } = await ownedDish(dishId);

  const name = input.name.trim();
  if (!name) throw new Error("Name is required");
  if (!Number.isInteger(input.price) || input.price < 0) throw new Error("Invalid price");
  const category = db.categories.find((c) => c.id === input.categoryId);
  if (category?.restaurantId !== restaurantId) throw new Error("Invalid category");
  if (![0, 1, 2, 3].includes(input.spiceLevel)) throw new Error("Invalid spice level");

  Object.assign(dish, {
    name,
    description: input.description.trim(),
    price: input.price,
    categoryId: input.categoryId,
    isSignature: input.isSignature,
    spiceLevel: input.spiceLevel,
    dietTags: input.dietTags.filter((t) => (DIET_TAGS as readonly string[]).includes(t)),
    allergens: input.allergens.filter((a) => (ALLERGENS as readonly string[]).includes(a)),
  });
  updateTag(tags.restaurant(restaurantId));
}
