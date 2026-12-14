import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { MENU_EVENT_TYPES, type MenuEventType } from "@/lib/domain/types";
import { prisma } from "@/lib/db";
import { isSupportedLanguage } from "@/lib/i18n/languages";
import { tags } from "./tags";

/**
 * Recording guest menu events (MenuEvent). The guest pages are cached, so the
 * browser reports events itself (lib/client/track.ts → POST /api/events) and
 * this checks and stores them. Anyone can call that endpoint, so everything is
 * validated: a live restaurant, a guest language, and a dish of that restaurant.
 */

export interface MenuEventInput {
  slug: string;
  type: MenuEventType;
  lang: string;
  dishId?: string;
}

/** Events about one dish need its id; the others must not have one. */
const DISH_EVENTS: readonly MenuEventType[] = ["view", "add"];

/** Shape check for the request body. Returns null when it isn't a valid event. */
export function parseMenuEvent(body: unknown): MenuEventInput | null {
  if (!body || typeof body !== "object") return null;
  const { slug, type, lang, dishId } = body as Record<string, unknown>;
  if (typeof slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 80) return null;
  if (typeof type !== "string" || !(MENU_EVENT_TYPES as readonly string[]).includes(type)) return null;
  if (typeof lang !== "string" || !isSupportedLanguage(lang)) return null;
  const needsDish = DISH_EVENTS.includes(type as MenuEventType);
  if (needsDish !== (typeof dishId === "string")) return null;
  if (typeof dishId === "string" && (dishId.length === 0 || dishId.length > 40)) return null;
  return { slug, type: type as MenuEventType, lang, ...(needsDish ? { dishId: dishId as string } : {}) };
}

/** The restaurant an event is for, if guests can see its menu right now. Cached like the guest pages. */
async function liveRestaurantId(slug: string): Promise<string | null> {
  "use cache";
  cacheLife("max");
  cacheTag(tags.restaurants);
  const r = await prisma.restaurant.findUnique({ where: { slug }, select: { id: true, status: true } });
  if (!r) return null;
  cacheTag(tags.restaurant(r.id));
  return r.status === "active" ? r.id : null;
}

/** Store one event. False when the restaurant or dish isn't one guests can see. */
export async function recordMenuEvent(e: MenuEventInput): Promise<boolean> {
  const restaurantId = await liveRestaurantId(e.slug);
  if (!restaurantId) return false;
  if (e.dishId) {
    const found = await prisma.dish.count({ where: { id: e.dishId, category: { restaurantId } } });
    if (!found) return false;
  }
  await prisma.menuEvent.create({
    data: { restaurantId, dishId: e.dishId ?? null, type: e.type, language: e.lang },
  });
  return true;
}
