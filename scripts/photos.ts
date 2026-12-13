/**
 * Photo storage setup and clean-up.
 *
 *   npm run photos
 *
 * 1. With Supabase keys set, creates the public bucket if it doesn't exist.
 * 2. Moves images still stored inside the database (data: URLs from before
 *    storage existed) into storage, and points the rows at the new files.
 *
 * Safe to run again: it only touches rows that still hold data: URLs.
 */
import "dotenv/config";
import { prisma } from "@/lib/db";
import { DEFAULT_BUCKET, getImageStore, saveImage } from "@/lib/storage";
import { ensureSupabaseBucket } from "@/lib/storage/supabase";

async function main() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    const bucket = process.env.SUPABASE_BUCKET || DEFAULT_BUCKET;
    console.log(`Bucket "${bucket}": ${await ensureSupabaseBucket(url, key, bucket)}`);
  }
  console.log(`Storing images in ${getImageStore().name}`);

  let moved = 0;
  let skipped = 0;
  const dishes = await prisma.dish.findMany({
    where: { photoUrl: { startsWith: "data:" } },
    select: { id: true, photoUrl: true, category: { select: { restaurantId: true } } },
  });
  for (const d of dishes) {
    const stored = await saveImage(d.category.restaurantId, `dish-${d.id}`, d.photoUrl!);
    if (!stored) {
      skipped++;
      continue;
    }
    await prisma.dish.update({ where: { id: d.id }, data: { photoUrl: stored } });
    moved++;
  }

  const restaurants = await prisma.restaurant.findMany({
    where: { OR: [{ coverUrl: { startsWith: "data:" } }, { logoUrl: { startsWith: "data:" } }] },
    select: { id: true, coverUrl: true, logoUrl: true },
  });
  for (const r of restaurants) {
    for (const kind of ["cover", "logo"] as const) {
      const current = kind === "cover" ? r.coverUrl : r.logoUrl;
      if (!current?.startsWith("data:")) continue;
      const stored = await saveImage(r.id, kind, current);
      if (!stored) {
        skipped++;
        continue;
      }
      await prisma.restaurant.update({ where: { id: r.id }, data: kind === "cover" ? { coverUrl: stored } : { logoUrl: stored } });
      moved++;
    }
  }
  console.log(`Moved ${moved} image(s) out of the database${skipped ? `, skipped ${skipped} that weren't valid images` : ""}.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
