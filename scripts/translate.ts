/**
 * Translate everything that is missing or out of date: restaurant names,
 * categories and dishes. Owners' saves already do this after each save; this
 * catches up menus made before translation was set up, or after the free-tier
 * limit was hit.
 *
 *   npm run translate                 every restaurant
 *   npm run translate -- <slug>       one restaurant
 *
 * Needs GEMINI_API_KEY. Each restaurant's pending items are batched, chunked
 * and paced only when the menu is larger than one request.
 */
import "dotenv/config";
import { prisma } from "@/lib/db";
import { getTranslator, translateRestaurant } from "@/lib/translate";

async function main() {
  const t = getTranslator();
  if (!t) {
    console.error("GEMINI_API_KEY is not set: nothing to do.");
    process.exitCode = 1;
    return;
  }
  const slug = process.argv[2];
  const restaurants = await prisma.restaurant.findMany({
    where: slug ? { slug } : undefined,
    orderBy: { createdAt: "asc" },
    select: { id: true, slug: true },
  });
  if (slug && restaurants.length === 0) console.error(`No restaurant "${slug}".`);
  console.log(`Translating with ${t.name}…`);
  for (const r of restaurants) {
    const done = await translateRestaurant(r.id);
    console.log(`${r.slug}: ${done.categories} categories, ${done.dishes} dishes translated`);
  }
}

main().finally(() => prisma.$disconnect());
