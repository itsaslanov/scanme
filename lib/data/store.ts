import "server-only";
import type {
  Category,
  CategoryTranslation,
  Dish,
  DishTranslation,
  PlatformSettings,
  Restaurant,
  User,
} from "@/lib/domain/types";
import {
  hanokCategories,
  hanokCategoryTranslations,
  hanokDishes,
  hanokDishTranslations,
  hanokRestaurant,
} from "./fixtures/hanok-kitchen";
import {
  otherCategories,
  otherCategoryTranslations,
  otherDishes,
  otherDishTranslations,
  otherOwners,
  otherRestaurants,
} from "./fixtures/other-restaurants";
import { defaultPlatformSettings, kimOwner, superAdmin } from "./fixtures/platform";

/**
 * In-memory "database". The only module that touches fixtures; everything
 * else goes through lib/data/*. Mutations persist until the dev server
 * restarts. This whole file is what Prisma replaces.
 */
export interface Db {
  restaurants: Restaurant[];
  users: User[];
  categories: Category[];
  categoryTranslations: CategoryTranslation[];
  dishes: Dish[];
  dishTranslations: DishTranslation[];
  platform: PlatformSettings;
}

function seed(): Db {
  return structuredClone({
    restaurants: [hanokRestaurant, ...otherRestaurants],
    users: [kimOwner, superAdmin, ...otherOwners],
    categories: [...hanokCategories, ...otherCategories],
    categoryTranslations: [...hanokCategoryTranslations, ...otherCategoryTranslations],
    dishes: [...hanokDishes, ...otherDishes],
    dishTranslations: [...hanokDishTranslations, ...otherDishTranslations],
    platform: defaultPlatformSettings,
  });
}

// Kept on globalThis so hot reloads don't wipe in-progress edits.
const g = globalThis as unknown as { __oazizDb?: Db };
export const db: Db = (g.__oazizDb ??= seed());
