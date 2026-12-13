"use server";

import { updateTag } from "next/cache";
import type { PlatformSettings, RestaurantStatus } from "@/lib/domain/types";
import { prisma } from "@/lib/db";
import { getAdminSession } from "./admin";
import { DEMO_OWNER_RESTAURANT_ID } from "./owner";
import { tags } from "./tags";

/**
 * Super admin mutations. Validation errors come back as `{ ok: false, error }`.
 * Every admin action will be logged once auth lands ("All admin actions are logged.").
 */

export type AdminResult = { ok: true } | { ok: false; error: string };
const fail = (error: string): AdminResult => ({ ok: false, error });

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** The signed-in admin (session lookup later). Throws if not an admin. */
async function admin() {
  const session = await getAdminSession();
  if (session.role !== "admin") throw new Error("Not an admin");
  return session;
}

// ── Auth (placeholders until Better Auth: admin + two-factor plugins) ──

/** A · Admin sign in. Only admins pass; next step is the 6-digit code. */
export async function adminSignIn(email: string, password: string): Promise<AdminResult> {
  const user = EMAIL.test(email.trim())
    ? await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } })
    : null;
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
  const r = await prisma.restaurant.updateMany({ where: { id: restaurantId }, data: { status } });
  if (r.count === 0) return fail("Restaurant not found");
  updateTag(tags.restaurant(restaurantId));
  updateTag(tags.restaurants);
  return { ok: true };
}

/** "Delete restaurant" (after confirm): removes the restaurant, its menu and its owner. */
export async function deleteRestaurantAsAdmin(restaurantId: string): Promise<AdminResult> {
  await admin();
  if (restaurantId === DEMO_OWNER_RESTAURANT_ID) {
    return fail("This is the demo owner’s restaurant, so it can’t be deleted in the demo.");
  }
  const r = await prisma.restaurant.findUnique({ where: { id: restaurantId }, select: { id: true, ownerId: true } });
  if (!r) return fail("Restaurant not found");
  // Deleting the owner cascades to the restaurant, categories, dishes and translations.
  await prisma.user.delete({ where: { id: r.ownerId } });
  updateTag(tags.restaurant(r.id));
  updateTag(tags.restaurants);
  return { ok: true };
}

/** Opening Restaurants clears the "3 new" badge. */
export async function markRestaurantsSeen(): Promise<AdminResult> {
  const user = await admin();
  await prisma.user.update({ where: { id: user.id }, data: { lastSeenRestaurantsAt: new Date() } });
  updateTag(tags.admin);
  return { ok: true };
}

// ── Settings ───────────────────────────────────────────────────────────

/** Platform toggles and Maintenance mode. Maintenance on → every guest route shows 09 Back soon. */
export async function setPlatformSetting(key: keyof PlatformSettings, value: boolean): Promise<AdminResult> {
  await admin();
  const keys: (keyof PlatformSettings)[] = ["openSignups", "autoPublishMenus", "autoTranslate", "maintenanceMode"];
  if (!keys.includes(key)) return fail("Unknown setting");
  await prisma.platformSettings.upsert({
    where: { id: 1 },
    create: { id: 1, [key]: value },
    update: { [key]: value },
  });
  updateTag(tags.platform);
  return { ok: true };
}

export async function updateAdminName(name: string): Promise<AdminResult> {
  const user = await admin();
  const clean = name.trim();
  if (!clean) return fail("Enter a name");
  if (clean.length > 40) return fail("Keep the name under 40 characters");
  await prisma.user.update({ where: { id: user.id }, data: { name: clean } });
  updateTag(tags.admin);
  return { ok: true };
}

export async function setTwoFactor(on: boolean): Promise<AdminResult> {
  const user = await admin();
  await prisma.user.update({ where: { id: user.id }, data: { twoFactorEnabled: on } });
  updateTag(tags.admin);
  return { ok: true };
}

/** "Sign out" on another device. The current session can't be signed out from here. */
export async function signOutSession(sessionId: string): Promise<AdminResult> {
  const user = await admin();
  const s = await prisma.adminSession.findFirst({ where: { id: sessionId, userId: user.id } });
  if (!s) return fail("Session not found");
  if (s.current) return fail("Use Log out to end this session");
  await prisma.adminSession.delete({ where: { id: sessionId } });
  updateTag(tags.admin);
  return { ok: true };
}

export async function inviteAdmin(email: string): Promise<AdminResult> {
  await admin();
  const clean = email.trim().toLowerCase();
  if (!EMAIL.test(clean)) return fail("Enter a valid email");
  const [member, invited] = await Promise.all([
    prisma.user.findFirst({ where: { role: "admin", email: clean } }),
    prisma.adminInvite.findUnique({ where: { email: clean } }),
  ]);
  if (member || invited) return fail("Already on the team or invited");
  await prisma.adminInvite.create({ data: { email: clean } });
  // TODO: send the invite email.
  updateTag(tags.admin);
  return { ok: true };
}
