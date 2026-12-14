"use server";

import { updateTag } from "next/cache";
import type { PlatformSettings, RestaurantStatus } from "@/lib/domain/types";
import { prisma } from "@/lib/db";
import { headers } from "next/headers";
import { after } from "next/server";
import { discardRestaurantImages } from "@/lib/storage";
import { APIError } from "better-auth/api";
import { adminAuth } from "@/lib/auth";
import { paths } from "@/lib/paths";
import {
  clear,
  clientIp,
  firstBlocked,
  hit,
  hitAll,
  LIMITS,
  minutes,
  retryAfter,
  type Limit,
} from "@/lib/rate-limit";
import { DEMO_OWNER_RESTAURANT_ID } from "./owner";
import { requireAdmin } from "./session";
import { tags } from "./tags";

/**
 * Super admin mutations. Validation errors come back as `{ ok: false, error }`.
 * Each one checks the admin session itself (requireAdmin), whatever page called it.
 * TODO: log every admin action ("All admin actions are logged.").
 */

export type AdminResult = { ok: true } | { ok: false; error: string };
const fail = (error: string) => ({ ok: false as const, error });

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The signed-in admin's user id. Redirects to /admin/login otherwise. */
async function admin() {
  const { userId } = await requireAdmin();
  return { id: userId };
}

// ── Auth (Better Auth: email + password, then a TOTP code when 2-step is on) ──

const WRONG_LOGIN = "Email or password is wrong";

const tooMany = (seconds: number) => `Too many attempts. Try again in ${minutes(seconds)} min.`;

/** A · Admin sign in. Only admins pass. `next` is the code step when 2-step is on, else the console. */
export async function adminSignIn(email: string, password: string): Promise<{ ok: true; next: string } | { ok: false; error: string }> {
  const clean = email.trim().toLowerCase();
  if (!EMAIL.test(clean) || !password) return fail(WRONG_LOGIN);

  // Same buckets as owner sign-in: wrong passwords per account and per IP.
  const limits: [Limit, string][] = [
    [LIMITS.loginEmail, clean],
    [LIMITS.loginIp, await clientIp()],
  ];
  const wait = await firstBlocked(limits);
  if (wait) return fail(tooMany(wait));

  const user = await prisma.user.findUnique({ where: { email: clean }, select: { role: true } });
  if (user?.role !== "admin") {
    await hitAll(limits);
    return fail(WRONG_LOGIN);
  }
  try {
    const r = await adminAuth.api.signInEmail({ body: { email: clean, password }, headers: await headers() });
    await clear(LIMITS.loginEmail, clean);
    const needsCode = "twoFactorRedirect" in r && r.twoFactorRedirect;
    return { ok: true, next: needsCode ? paths.admin.verify : paths.admin.home };
  } catch (e) {
    if (e instanceof APIError) {
      await hitAll(limits);
      return fail(WRONG_LOGIN);
    }
    throw e;
  }
}

/** B · 2-step code: a 6-digit authenticator code, or one of the backup codes. */
export async function adminVerifyCode(code: string, kind: "totp" | "backup", trustDevice: boolean): Promise<AdminResult> {
  const clean = kind === "totp" ? code.replace(/\s|-/g, "") : code.trim();
  if (kind === "totp" ? !/^\d{6}$/.test(clean) : clean.length < 8) {
    return fail(kind === "totp" ? "Enter the 6-digit code" : "Enter a valid backup code");
  }
  // Better Auth locks the account after 10 wrong codes; this also limits one IP across accounts.
  const ip = await clientIp();
  const wait = await retryAfter(LIMITS.twoFactorIp, ip);
  if (wait) return fail(tooMany(wait));
  try {
    const body = { code: clean, trustDevice };
    if (kind === "totp") await adminAuth.api.verifyTOTP({ body, headers: await headers() });
    else await adminAuth.api.verifyBackupCode({ body, headers: await headers() });
  } catch (e) {
    if (e instanceof APIError) {
      const code = String(e.body?.code ?? "");
      if (/COOKIE/.test(code)) return fail("Your sign-in expired. Go back and sign in again.");
      if (/LOCKED|TOO_MANY/.test(code)) return fail("Too many tries. Wait a few minutes and sign in again.");
      await hit(LIMITS.twoFactorIp, ip);
      return fail("That code didn’t work. Try the newest one.");
    }
    throw e;
  }
  return { ok: true };
}

/** Sidebar → Log out. The client then goes to /admin/login. */
export async function adminSignOut(): Promise<void> {
  await adminAuth.api.signOut({ headers: await headers() });
}

/** Settings → Password → Change. Signs out the admin's other devices. */
export async function changeAdminPassword(current: string, next: string): Promise<AdminResult> {
  const user = await admin();
  if (next.length < 10 || !/\d/.test(next)) return fail("New password: at least 10 characters, with a number");
  const wait = await retryAfter(LIMITS.passwordUser, user.id);
  if (wait) return fail(tooMany(wait));
  try {
    await adminAuth.api.changePassword({
      body: { currentPassword: current, newPassword: next, revokeOtherSessions: true },
      headers: await headers(),
    });
  } catch (e) {
    if (e instanceof APIError) {
      await hit(LIMITS.passwordUser, user.id);
      return fail("Current password is wrong");
    }
    throw e;
  }
  await clear(LIMITS.passwordUser, user.id);
  await prisma.user.update({ where: { id: user.id }, data: { passwordChangedAt: new Date() } });
  updateTag(tags.admin);
  return { ok: true };
}

/**
 * Turning 2-step on, step 1: check the password and create a secret. Returns the
 * otpauth:// link (shown as a QR code) and the backup codes, shown once.
 * 2-step is only on after confirmTwoFactor() checks a first code.
 */
export async function startTwoFactor(password: string): Promise<{ ok: true; totpURI: string; backupCodes: string[] } | { ok: false; error: string }> {
  const user = await admin();
  const wait = await retryAfter(LIMITS.passwordUser, user.id);
  if (wait) return fail(tooMany(wait));
  try {
    const r = await adminAuth.api.enableTwoFactor({ body: { password, method: "totp" }, headers: await headers() });
    if (!("totpURI" in r)) return fail("Couldn’t start 2-step setup");
    await clear(LIMITS.passwordUser, user.id);
    return { ok: true, totpURI: r.totpURI, backupCodes: r.backupCodes };
  } catch (e) {
    if (e instanceof APIError) {
      if (!/PASSWORD/.test(String(e.body?.code))) return fail("Couldn’t start 2-step setup");
      await hit(LIMITS.passwordUser, user.id);
      return fail("Password is wrong");
    }
    throw e;
  }
}

/** Turning 2-step on, step 2: the first code from the app proves it is set up. */
export async function confirmTwoFactor(code: string): Promise<AdminResult> {
  await admin();
  const clean = code.replace(/\s|-/g, "");
  if (!/^\d{6}$/.test(clean)) return fail("Enter the 6-digit code");
  try {
    await adminAuth.api.verifyTOTP({ body: { code: clean }, headers: await headers() });
  } catch (e) {
    if (e instanceof APIError) return fail("That code didn’t work. Check the app and try again.");
    throw e;
  }
  updateTag(tags.admin);
  return { ok: true };
}

export async function disableTwoFactor(password: string): Promise<AdminResult> {
  const user = await admin();
  const wait = await retryAfter(LIMITS.passwordUser, user.id);
  if (wait) return fail(tooMany(wait));
  try {
    await adminAuth.api.disableTwoFactor({ body: { password }, headers: await headers() });
  } catch (e) {
    if (e instanceof APIError) {
      await hit(LIMITS.passwordUser, user.id);
      return fail("Password is wrong");
    }
    throw e;
  }
  await clear(LIMITS.passwordUser, user.id);
  updateTag(tags.admin);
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
  after(() => discardRestaurantImages(r.id));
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

/** "Sign out" on another device. The current session can't be signed out from here. */
export async function signOutSession(sessionId: string): Promise<AdminResult> {
  const user = await admin();
  const { sessionId: current } = await requireAdmin();
  if (sessionId === current) return fail("Use Log out to end this session");
  const r = await prisma.session.deleteMany({ where: { id: sessionId, userId: user.id } });
  if (r.count === 0) return fail("Session not found");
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
