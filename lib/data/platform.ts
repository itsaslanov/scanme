import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { PlatformSettings } from "@/lib/domain/types";
import { prisma } from "@/lib/db";
import { tags } from "./tags";

const DEFAULTS: PlatformSettings = {
  openSignups: true,
  autoPublishMenus: true,
  autoTranslate: true,
  maintenanceMode: false,
};

/** Platform-wide settings (super admin → Settings). Single row, id 1. */
export async function getPlatformSettings(): Promise<PlatformSettings> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.platform);
  const row = await prisma.platformSettings.findUnique({ where: { id: 1 } });
  if (!row) return DEFAULTS;
  const { openSignups, autoPublishMenus, autoTranslate, maintenanceMode } = row;
  return { openSignups, autoPublishMenus, autoTranslate, maintenanceMode };
}
