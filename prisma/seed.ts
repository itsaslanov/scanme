/**
 * Seed the database with the demo data (Hanok Kitchen + the restaurants from
 * the admin mocks, the demo owner and admin).
 *
 *   npx prisma db seed                 fills an EMPTY database, otherwise does nothing
 *   SEED_RESET=1 npx prisma db seed    wipes the tables and reloads the demo data
 *
 * The demo owner and admin get the password in DEMO_PASSWORD, or a random one
 * printed once when it is not set.
 *
 * The first form runs on every Vercel deploy (vercel-build), so it must never
 * touch existing data.
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";
import { pgConfig } from "../lib/db-config";
import {
  hanokCategories,
  hanokCategoryTranslations,
  hanokDishes,
  hanokDishTranslations,
  hanokRestaurant,
} from "../lib/data/fixtures/hanok-kitchen";
import {
  otherCategories,
  otherCategoryTranslations,
  otherDishes,
  otherDishTranslations,
  otherOwners,
  otherRestaurants,
} from "../lib/data/fixtures/other-restaurants";
import { defaultPlatformSettings, kimOwner, superAdmin } from "../lib/data/fixtures/platform";
import { randomBytes, randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { categorySourceHash, dishSourceHash, latinSourceHash } from "../lib/translate/hash";

const prisma = new PrismaClient({ adapter: new PrismaPg(pgConfig()) });

async function main() {
  const reset = process.env.SEED_RESET === "1";
  if (!reset && (await prisma.user.count()) > 0) {
    console.log("Database already has data; skipping seed (set SEED_RESET=1 to reload the demo data).");
    return;
  }

  // Order matters: users cascade to restaurants → categories → dishes.
  await prisma.adminInvite.deleteMany();
  await prisma.verification.deleteMany();
  // Cascades to sessions, accounts and 2-step secrets too.
  await prisma.user.deleteMany();
  await prisma.platformSettings.deleteMany();

  await prisma.user.createMany({
    data: [kimOwner, superAdmin, ...otherOwners].map((u) => ({
      id: u.id,
      role: u.role,
      name: u.name,
      email: u.email,
      passwordChangedAt: new Date(u.passwordChangedAt),
      twoFactorEnabled: u.twoFactorEnabled,
      lastSeenRestaurantsAt: u.lastSeenRestaurantsAt ? new Date(u.lastSeenRestaurantsAt) : null,
      createdAt: new Date(u.createdAt),
    })),
  });

  await prisma.restaurant.createMany({
    data: [hanokRestaurant, ...otherRestaurants].map((r) => ({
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
      hours: r.hours as object[],
      breakTime: r.breakTime ?? undefined,
      ...r.display,
      weeklyReport: r.weeklyReport,
      ownerId: r.ownerId,
      latinSourceHash: latinSourceHash(r),
      createdAt: new Date(r.createdAt),
      menuUpdatedAt: new Date(r.menuUpdatedAt),
    })),
  });

  await prisma.category.createMany({ data: [...hanokCategories, ...otherCategories] });
  // Hand-written demo translations get the fingerprint of their source text, so
  // automatic translation treats them as up to date and leaves them alone.
  const categories = new Map([...hanokCategories, ...otherCategories].map((c) => [c.id, c]));
  const dishes = new Map([...hanokDishes, ...otherDishes].map((d) => [d.id, d]));
  await prisma.categoryTranslation.createMany({
    data: [...hanokCategoryTranslations, ...otherCategoryTranslations].map((t) => ({
      ...t,
      sourceHash: categorySourceHash(categories.get(t.categoryId)!),
    })),
  });
  // Demo dishes date from their restaurant's sign-up, so "new dishes" on the admin Overview stays meaningful.
  const restaurantCreated = new Map([hanokRestaurant, ...otherRestaurants].map((r) => [r.id, new Date(r.createdAt)]));
  const categoryCreated = new Map(
    [...hanokCategories, ...otherCategories].map((c) => [c.id, restaurantCreated.get(c.restaurantId)]),
  );
  await prisma.dish.createMany({
    data: [...hanokDishes, ...otherDishes].map((d) => ({ ...d, createdAt: categoryCreated.get(d.categoryId) })),
  });
  await prisma.dishTranslation.createMany({
    data: [...hanokDishTranslations, ...otherDishTranslations].map((t) => ({
      ...t,
      sourceHash: dishSourceHash(dishes.get(t.dishId)!),
    })),
  });

  await prisma.platformSettings.create({ data: { id: 1, ...defaultPlatformSettings } });

  // Sign-in for the demo owner and admin only. The other owners exist for the
  // admin lists and have no password, so nobody can sign in as them.
  const password = process.env.DEMO_PASSWORD || `demo-${randomBytes(9).toString("base64url")}`;
  const hash = await hashPassword(password);
  await prisma.account.createMany({
    data: [kimOwner, superAdmin].map((u) => ({
      id: randomUUID(),
      accountId: u.id,
      providerId: "credential",
      userId: u.id,
      password: hash,
    })),
  });

  const counts = {
    users: await prisma.user.count(),
    restaurants: await prisma.restaurant.count(),
    categories: await prisma.category.count(),
    dishes: await prisma.dish.count(),
  };
  console.log("Seeded", counts);
  console.log(
    process.env.DEMO_PASSWORD
      ? `Demo sign-in: ${kimOwner.email} (/owner) and ${superAdmin.email} (/admin), password from DEMO_PASSWORD.`
      : `Demo sign-in: ${kimOwner.email} (/owner) and ${superAdmin.email} (/admin), password: ${password}\n` +
          "Save it now: it is not stored anywhere else. Set DEMO_PASSWORD to choose your own.",
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
