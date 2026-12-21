"use server";

import { headers } from "next/headers";
import { updateTag } from "next/cache";
import { after } from "next/server";
import { APIError } from "better-auth/api";
import { WEEKDAYS, type DayHours } from "@/lib/domain/types";
import { restaurantNameError } from "@/lib/domain/restaurant-name";
import { ownerAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { isSupportedLanguage } from "@/lib/i18n/languages";
import { paths } from "@/lib/paths";
import {
  clear,
  clientIp,
  consume,
  firstBlocked,
  hit,
  hitAll,
  LIMITS,
  minutes,
  retryAfter,
  type Limit,
} from "@/lib/rate-limit";
import { getPlatformSettings } from "./platform";
import { getOwnerSignIn } from "./session";
import { tags } from "./tags";
import { getOwnerT } from "@/lib/i18n/owner/server";
import type { OwnerT } from "@/lib/i18n/owner";
import { romanizeRestaurant } from "@/lib/translate";

/**
 * Owner auth forms (Better Auth, email + password). Errors are Korean, shown
 * inline. On success they return `redirectTo` and the form navigates with the
 * Next router; a redirect() in a server action caused full page loads.
 */

export interface FormState {
  error?: string;
  /** Field to highlight. */
  field?: string;
  sent?: boolean;
  /** Set on success: where the form should navigate. */
  redirectTo?: string;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validPassword = (p: string) => p.length >= 8 && p.length <= 128 && /\d/.test(p);

/** Errors are in the owner's UI language (lib/i18n/owner). */
const tooMany = (t: OwnerT, seconds: number) => t("err.tooMany", { n: minutes(seconds) });

export async function signIn(_prev: FormState, form: FormData): Promise<FormState> {
  const t = await getOwnerT();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!EMAIL.test(email)) return { error: t("err.emailInvalid"), field: "email" };
  if (!password) return { error: t("err.passwordRequired"), field: "password" };

  // Wrong passwords are limited per account and per IP; a successful sign-in clears the account's count.
  const limits: [Limit, string][] = [
    [LIMITS.loginEmail, email],
    [LIMITS.loginIp, await clientIp()],
  ];
  const wait = await firstBlocked(limits);
  if (wait) return { error: tooMany(t, wait) };

  // Admin accounts sign in at /admin only. Same message (and count) as a wrong password.
  const user = await prisma.user.findUnique({ where: { email }, select: { role: true } });
  if (user?.role !== "owner") {
    await hitAll(limits);
    return { error: t("err.wrongLogin") };
  }

  try {
    await ownerAuth.api.signInEmail({
      body: { email, password, rememberMe: form.get("remember") === "on" },
      headers: await headers(),
    });
  } catch (e) {
    if (e instanceof APIError) {
      await hitAll(limits);
      return { error: t("err.wrongLogin") };
    }
    throw e;
  }
  await clear(LIMITS.loginEmail, email);
  return { redirectTo: paths.owner.menu };
}

export async function signUp(_prev: FormState, form: FormData): Promise<FormState> {
  const t = await getOwnerT();
  if (!(await getPlatformSettings()).openSignups) {
    return { error: t("err.signupsClosed") };
  }
  const name = String(form.get("restaurantName") ?? "").trim();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const menuLanguage = String(form.get("menuLanguage") ?? "");
  const nameError = restaurantNameError(name);
  if (nameError) return { error: t(nameError), field: "restaurantName" };
  if (!EMAIL.test(email)) return { error: t("err.emailInvalid"), field: "email" };
  if (!validPassword(password)) return { error: t("err.passwordRule"), field: "password" };
  if (!isSupportedLanguage(menuLanguage)) return { error: t("err.menuLanguage"), field: "menuLanguage" };
  if (form.get("terms") !== "on") return { error: t("err.termsRequired"), field: "terms" };

  // Counted only once the form is valid, so fixing a typo doesn't use up the limit.
  const wait = await consume(LIMITS.signupIp, await clientIp());
  if (wait) return { error: tooMany(t, wait) };

  let userId: string;
  try {
    const r = await ownerAuth.api.signUpEmail({
      // The owner can change it in Settings; the restaurant name reads better than a blank in the sidebar.
      body: { name, email, password },
      headers: await headers(),
    });
    userId = r.user.id;
  } catch (e) {
    if (e instanceof APIError) {
      return e.body?.code === "USER_ALREADY_EXISTS" || e.body?.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL"
        ? { error: t("err.emailTaken"), field: "email" }
        : { error: t("err.signupFailed") };
    }
    throw e;
  }

  let restaurantId: string;
  try {
    ({ id: restaurantId } = await prisma.restaurant.create({
      data: {
        slug: await uniqueSlug(name),
        name,
        // Shown to guests and admins in latin script; the owner can't edit it yet, so it starts as the name.
        latinName: name,
        menuLanguage,
        hours: DEFAULT_HOURS as object[],
        ownerId: userId,
      },
      select: { id: true },
    }));
  } catch (e) {
    // Don't leave an owner without a restaurant: undo the account (cascades to its session).
    await prisma.user.delete({ where: { id: userId } }).catch(() => {});
    throw e;
  }
  updateTag(tags.restaurants);
  // Latin name for foreign guests ("한옥 키친" → "Hanok Kitchen"), after the response.
  // Over the limit (or unable to check it) it's skipped: guests see the name as typed,
  // and the owner's first save romanizes it.
  const romanizeWait = await consume(LIMITS.romanizeIp, await clientIp()).catch((e) => {
    console.warn("[translate] could not check the romanize limit:", e instanceof Error ? e.message : e);
    return -1;
  });
  if (romanizeWait === null) after(() => romanizeRestaurant(restaurantId));
  return { redirectTo: paths.owner.menu };
}

/** Always answers "sent", whether or not the email has an account, so the form can't be used to probe for accounts. */
export async function requestPasswordReset(_prev: FormState, form: FormData): Promise<FormState> {
  const t = await getOwnerT();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL.test(email)) return { error: t("err.emailInvalid"), field: "email" };

  const ipWait = await consume(LIMITS.resetRequestIp, await clientIp());
  if (ipWait) return { error: tooMany(t, ipWait) };
  // Over the per-email limit: answer "sent" as usual but send nothing, so this can't
  // flood someone's inbox (or the log) and still says nothing about the account.
  if (await consume(LIMITS.resetRequestEmail, email)) return { sent: true };

  const user = await prisma.user.findUnique({ where: { email }, select: { role: true } });
  if (user?.role === "owner") {
    await ownerAuth.api.requestPasswordReset({ body: { email }, headers: await headers() });
  }
  return { sent: true };
}

/** /owner/reset-password: set a new password with the token from the link. */
export async function resetPassword(_prev: FormState, form: FormData): Promise<FormState> {
  const t = await getOwnerT();
  const token = String(form.get("token") ?? "");
  const password = String(form.get("password") ?? "");
  const confirm = String(form.get("confirm") ?? "");
  if (!validPassword(password)) return { error: t("err.passwordRule"), field: "password" };
  if (password !== confirm) return { error: t("err.passwordsDiffer"), field: "confirm" };

  const ip = await clientIp();
  const wait = await retryAfter(LIMITS.resetTokenIp, ip);
  if (wait) return { error: tooMany(t, wait) };
  try {
    await ownerAuth.api.resetPassword({ body: { newPassword: password, token } });
  } catch (e) {
    if (e instanceof APIError) {
      await hit(LIMITS.resetTokenIp, ip);
      return { error: t("err.resetLinkInvalid") };
    }
    throw e;
  }
  return { sent: true };
}

/** Settings → 비밀번호 변경. Signs out the owner's other devices. */
export async function changeOwnerPassword(current: string, next: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const t = await getOwnerT();
  const s = await getOwnerSignIn();
  if (!s) return { ok: false, error: t("err.signInAgain") };
  if (!validPassword(next)) return { ok: false, error: t("err.newPasswordRule") };
  // A stolen session mustn't be able to guess the current password.
  const wait = await retryAfter(LIMITS.passwordUser, s.userId);
  if (wait) return { ok: false, error: tooMany(t, wait) };
  try {
    await ownerAuth.api.changePassword({
      body: { currentPassword: current, newPassword: next, revokeOtherSessions: true },
      headers: await headers(),
    });
  } catch (e) {
    if (e instanceof APIError) {
      await hit(LIMITS.passwordUser, s.userId);
      return { ok: false, error: t("err.currentPasswordWrong") };
    }
    throw e;
  }
  await clear(LIMITS.passwordUser, s.userId);
  const user = await prisma.user.update({
    where: { id: s.userId },
    data: { passwordChangedAt: new Date() },
    select: { restaurant: { select: { id: true } } },
  });
  if (user.restaurant) updateTag(tags.restaurant(user.restaurant.id));
  return { ok: true };
}

/** Sidebar → 로그아웃. The client then goes to /owner/login. */
export async function signOutOwner(): Promise<void> {
  await ownerAuth.api.signOut({ headers: await headers() });
}

// ── Helpers ──────────────────────────────────────────────────────────────

/** New restaurants start open 11:00–21:00 every day; the owner edits this on 매장 정보. */
const DEFAULT_HOURS: DayHours[] = WEEKDAYS.map((day) => ({ day, isOpen: true, opens: "11:00", closes: "21:00" }));

/**
 * URL slug for the QR code, from the restaurant name: latin letters and digits
 * kept, the rest dropped ("Hanok Kitchen 한옥" → "hanok-kitchen"). Names with no
 * latin letters get "menu-xxxxxx". A number is added when the slug is taken.
 */
async function uniqueSlug(name: string): Promise<string> {
  const base =
    name
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40)
      .replace(/-+$/, "") || `menu-${Math.random().toString(36).slice(2, 8)}`;
  for (let n = 1; n < 50; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    if (!(await prisma.restaurant.findUnique({ where: { slug }, select: { id: true } }))) return slug;
  }
  return `${base}-${Date.now().toString(36)}`;
}
