"use server";

import { updateTag } from "next/cache";
import type { RestaurantStatus } from "@/lib/domain/types";
import { getAdminSession } from "./admin";
import { db } from "./store";
import { tags } from "./tags";

/** Super admin mutations. Every admin action will be logged ("All admin actions are logged."). */

/** "Suspend restaurant" / "Unsuspend restaurant". Suspended → guests see 08 Menu unavailable. */
export async function setRestaurantStatus(restaurantId: string, status: RestaurantStatus) {
  await getAdminSession();
  const r = db.restaurants.find((x) => x.id === restaurantId);
  if (!r) throw new Error("Restaurant not found");
  r.status = status;
  updateTag(tags.restaurant(restaurantId));
  updateTag(tags.restaurants);
}

/** Settings → Maintenance mode. On → every guest route shows 09 Back soon. */
export async function setMaintenanceMode(on: boolean) {
  await getAdminSession();
  db.platform.maintenanceMode = on;
  updateTag(tags.platform);
}
