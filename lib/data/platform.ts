import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { PlatformSettings } from "@/lib/domain/types";
import { db } from "./store";
import { tags } from "./tags";

/** Platform-wide settings (super admin → Settings). */
export async function getPlatformSettings(): Promise<PlatformSettings> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.platform);
  return { ...db.platform };
}
