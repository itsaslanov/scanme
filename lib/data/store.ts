import "server-only";
import type {
  AdminInvite,
  AdminSession,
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
import { adminSessions, defaultPlatformSettings, kimOwner, superAdmin } from "./fixtures/platform";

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
  adminSessions: AdminSession[];
  adminInvites: AdminInvite[];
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
    adminSessions,
    adminInvites: [],
  });
}

// Kept on globalThis so hot reloads don't wipe in-progress edits, but
// reseeded when the fixtures themselves change (otherwise a running dev
// server keeps serving stale fixture data until restarted).
const g = globalThis as unknown as { __oazizDb?: Db; __oazizSeedSig?: string };
const fresh = seed();
const signature = JSON.stringify(fresh);
if (!g.__oazizDb || g.__oazizSeedSig !== signature) {
  g.__oazizDb = fresh;
  g.__oazizSeedSig = signature;
}
export const db: Db = g.__oazizDb;
