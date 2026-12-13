import "server-only";
import type {
  Category as CategoryRow,
  Dish as DishRow,
  Restaurant as RestaurantRow,
  User as UserRow,
} from "@/lib/generated/prisma/client";
import type { Category, DayHours, Dish, Restaurant, SpiceLevel, User } from "@/lib/domain/types";

/**
 * Prisma rows → domain types (lib/domain/types.ts). Dates become ISO strings
 * so results stay serializable through `use cache` and into Client Components.
 */

export function toRestaurant(r: RestaurantRow): Restaurant {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    latinName: r.latinName,
    menuLanguage: r.menuLanguage,
    status: r.status,
    cuisine: r.cuisine,
    phone: r.phone,
    address: r.address,
    areaLabel: r.areaLabel,
    latinAreaLabel: r.latinAreaLabel,
    logoUrl: r.logoUrl,
    coverUrl: r.coverUrl,
    hours: r.hours as unknown as DayHours[],
    breakTime: (r.breakTime as Restaurant["breakTime"]) ?? null,
    display: {
      showPhotos: r.showPhotos,
      showDietTags: r.showDietTags,
      showAllergens: r.showAllergens,
      showSpiceLevel: r.showSpiceLevel,
      showSoldOut: r.showSoldOut,
    },
    weeklyReport: r.weeklyReport,
    ownerId: r.ownerId,
    createdAt: r.createdAt.toISOString(),
    menuUpdatedAt: r.menuUpdatedAt.toISOString(),
  };
}

export function toCategory(c: CategoryRow): Category {
  return { id: c.id, restaurantId: c.restaurantId, name: c.name, sortOrder: c.sortOrder };
}

export function toDish(d: DishRow): Dish {
  return {
    id: d.id,
    categoryId: d.categoryId,
    name: d.name,
    description: d.description,
    price: d.price,
    photoUrl: d.photoUrl,
    isSignature: d.isSignature,
    isAvailable: d.isAvailable,
    spiceLevel: d.spiceLevel as SpiceLevel,
    dietTags: d.dietTags,
    allergens: d.allergens,
    ingredients: d.ingredients,
    sortOrder: d.sortOrder,
  };
}

export function toUser(u: UserRow): User {
  return {
    id: u.id,
    role: u.role,
    name: u.name,
    email: u.email,
    passwordChangedAt: u.passwordChangedAt.toISOString(),
    twoFactorEnabled: u.twoFactorEnabled,
    lastSeenRestaurantsAt: u.lastSeenRestaurantsAt?.toISOString(),
    createdAt: u.createdAt.toISOString(),
  };
}
