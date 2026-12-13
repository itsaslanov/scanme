"use server";

import { updateTag } from "next/cache";
import type { PlatformSettings, RestaurantStatus } from "@/lib/domain/types";
import { getAdminSession } from "./admin";
import { db } from "./store";
import { tags } from "./tags";

/**
 * Super admin mutations. Validation errors come back as `{ ok: false, error }`.
 * Every admin action will be logged once auth lands ("All admin actions are logged.").
 */

export type AdminResult = { ok: true } | { ok: false; error: string };
const fail = (error: string): AdminResult => ({ ok: false, error });

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** The demo owner panel is signed in as this restaurant; deleting it would break that app. */
const DEMO_OWNER_RESTAURANT = "rest_hanok";

async function admin() {
  const session = await getAdminSession();
  const user = db.users.find((u) => u.id === session.id);
  if (!user) throw new Error("No admin");
  return user;
}

// ── Auth (placeholders until Better Auth: admin + two-factor plugins) ──

/** A · Admin sign in. Only admins pass; next step is the 6-digit code. */
export async function adminSignIn(email: string, password: string): Promise<AdminResult> {
  const user = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!EMAIL.test(email.trim()) || !password || user?.role !== "admin") {
    return fail("Email or password is wrong");
  }
  // TODO(better-auth): signIn.email + role check; returns twoFactorRedirect.
  return { ok: true };
}

/** B · 2-step code. Demo accepts any 6 digits (or an 8+ character backup code). */
export async function adminVerifyCode(code: string, kind: "totp" | "backup"): Promise<AdminResult> {
  const clean = code.replace(/\s|-/g, "");
  if (kind === "totp" ? !/^\d{6}$/.test(clean) : clean.length < 8) {
    return fail(kind === "totp" ? "Enter the 6-digit code" : "Enter a valid backup code");
  }
  // TODO(better-auth): twoFactor.verifyTotp({ code, trustDevice }) / verifyBackupCode
  return { ok: true };
}

// ── Restaurants ────────────────────────────────────────────────────────

/** "Suspend restaurant" / "Unsuspend restaurant". Suspended → guests see 08 Menu unavailable. */
export async function setRestaurantStatus(restaurantId: string, status: RestaurantStatus): Promise<AdminResult> {
  await admin();
  const r = db.restaurants.find((x) => x.id === restaurantId);
  if (!r) return fail("Restaurant not found");
  r.status = status;
  updateTag(tags.restaurant(restaurantId));
  updateTag(tags.restaurants);
  return { ok: true };
}

/** "Delete restaurant" (after confirm): removes the restaurant, its menu and its owner. */
export async function deleteRestaurantAsAdmin(restaurantId: string): Promise<AdminResult> {
  await admin();
  if (restaurantId === DEMO_OWNER_RESTAURANT) {
    return fail("This is the demo owner’s restaurant, so it can’t be deleted in the demo.");
  }
  const r = db.restaurants.find((x) => x.id === restaurantId);
  if (!r) return fail("Restaurant not found");
  const categoryIds = new Set(db.categories.filter((c) => c.restaurantId === r.id).map((c) => c.id));
  const dishIds = new Set(db.dishes.filter((d) => categoryIds.has(d.categoryId)).map((d) => d.id));
  db.dishTranslations = db.dishTranslations.filter((t) => !dishIds.has(t.dishId));
  db.dishes = db.dishes.filter((d) => !dishIds.has(d.id));
  db.categoryTranslations = db.categoryTranslations.filter((t) => !categoryIds.has(t.categoryId));
  db.categories = db.categories.filter((c) => !categoryIds.has(c.id));
  db.restaurants = db.restaurants.filter((x) => x.id !== r.id);
  db.users = db.users.filter((u) => u.id !== r.ownerId);
  updateTag(tags.restaurant(r.id));
  updateTag(tags.restaurants);
  return { ok: true };
}

/** Opening Restaurants clears the "3 new" badge. */
export async function markRestaurantsSeen(): Promise<AdminResult> {
  const user = await admin();
  user.lastSeenRestaurantsAt = new Date().toISOString();
  updateTag(tags.admin);
  return { ok: true };
}

// ── Settings ───────────────────────────────────────────────────────────

/** Platform toggles and Maintenance mode. Maintenance on → every guest route shows 09 Back soon. */
export async function setPlatformSetting(key: keyof PlatformSettings, value: boolean): Promise<AdminResult> {
  await admin();
  if (!(key in db.platform)) return fail("Unknown setting");
  db.platform[key] = value;
  updateTag(tags.platform);
  return { ok: true };
}

export async function updateAdminName(name: string): Promise<AdminResult> {
  const user = await admin();
  const clean = name.trim();
  if (!clean) return fail("Enter a name");
  if (clean.length > 40) return fail("Keep the name under 40 characters");
  user.name = clean;
  updateTag(tags.admin);
  return { ok: true };
}

export async function setTwoFactor(on: boolean): Promise<AdminResult> {
  const user = await admin();
  user.twoFactorEnabled = on;
  updateTag(tags.admin);
  return { ok: true };
}

/** "Sign out" on another device. The current session can't be signed out from here. */
export async function signOutSession(sessionId: string): Promise<AdminResult> {
  const user = await admin();
  const s = db.adminSessions.find((x) => x.id === sessionId && x.userId === user.id);
  if (!s) return fail("Session not found");
  if (s.current) return fail("Use Log out to end this session");
  db.adminSessions = db.adminSessions.filter((x) => x.id !== sessionId);
  updateTag(tags.admin);
  return { ok: true };
}

export async function inviteAdmin(email: string): Promise<AdminResult> {
  await admin();
  const clean = email.trim().toLowerCase();
  if (!EMAIL.test(clean)) return fail("Enter a valid email");
  if (db.users.some((u) => u.role === "admin" && u.email === clean) || db.adminInvites.some((i) => i.email === clean)) {
    return fail("Already on the team or invited");
  }
  db.adminInvites.push({ email: clean, invitedAt: new Date().toISOString() });
  // TODO: send the invite email.
  updateTag(tags.admin);
  return { ok: true };
}
