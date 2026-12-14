"use server";

import { headers } from "next/headers";
import { updateTag } from "next/cache";
import { after } from "next/server";
import { APIError } from "better-auth/api";
import { WEEKDAYS, type DayHours } from "@/lib/domain/types";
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
const WRONG_LOGIN = "이메일 또는 비밀번호가 맞지 않아요.";
const PASSWORD_RULE = "8자 이상, 숫자를 포함해 주세요";

const validPassword = (p: string) => p.length >= 8 && p.length <= 128 && /\d/.test(p);

const tooMany = (seconds: number) => `시도 횟수가 너무 많아요. ${minutes(seconds)}분 후에 다시 시도해 주세요.`;

export async function signIn(_prev: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!EMAIL.test(email)) return { error: "이메일 주소를 확인해 주세요.", field: "email" };
  if (!password) return { error: "비밀번호를 입력해 주세요.", field: "password" };

  // Wrong passwords are limited per account and per IP; a successful sign-in clears the account's count.
  const limits: [Limit, string][] = [
    [LIMITS.loginEmail, email],
    [LIMITS.loginIp, await clientIp()],
  ];
  const wait = await firstBlocked(limits);
  if (wait) return { error: tooMany(wait) };

  // Admin accounts sign in at /admin only. Same message (and count) as a wrong password.
  const user = await prisma.user.findUnique({ where: { email }, select: { role: true } });
  if (user?.role !== "owner") {
    await hitAll(limits);
    return { error: WRONG_LOGIN };
  }

  try {
    await ownerAuth.api.signInEmail({
      body: { email, password, rememberMe: form.get("remember") === "on" },
      headers: await headers(),
    });
  } catch (e) {
    if (e instanceof APIError) {
      await hitAll(limits);
      return { error: WRONG_LOGIN };
    }
    throw e;
  }
  await clear(LIMITS.loginEmail, email);
  return { redirectTo: paths.owner.menu };
}

export async function signUp(_prev: FormState, form: FormData): Promise<FormState> {
  if (!(await getPlatformSettings()).openSignups) {
    return { error: "지금은 새 매장 등록을 받지 않아요. 잠시 후 다시 시도해 주세요." };
  }
  const name = String(form.get("restaurantName") ?? "").trim();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const menuLanguage = String(form.get("menuLanguage") ?? "");
  if (!name) return { error: "매장 이름을 입력해 주세요.", field: "restaurantName" };
  if (name.length > 40) return { error: "매장 이름은 40자 이내로 입력해 주세요.", field: "restaurantName" };
  if (!EMAIL.test(email)) return { error: "이메일 주소를 확인해 주세요.", field: "email" };
  if (!validPassword(password)) return { error: PASSWORD_RULE, field: "password" };
  if (!isSupportedLanguage(menuLanguage)) return { error: "메뉴 언어를 선택해 주세요.", field: "menuLanguage" };
  if (form.get("terms") !== "on") return { error: "약관에 동의해 주세요.", field: "terms" };

  // Counted only once the form is valid, so fixing a typo doesn't use up the limit.
  const wait = await consume(LIMITS.signupIp, await clientIp());
  if (wait) return { error: tooMany(wait) };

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
        ? { error: "이미 가입된 이메일이에요. 로그인해 주세요.", field: "email" }
        : { error: "가입하지 못했어요. 잠시 후 다시 시도해 주세요." };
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
  after(() => romanizeRestaurant(restaurantId));
  return { redirectTo: paths.owner.menu };
}

/** Always answers "sent", whether or not the email has an account, so the form can't be used to probe for accounts. */
export async function requestPasswordReset(_prev: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL.test(email)) return { error: "이메일 주소를 확인해 주세요.", field: "email" };

  const ipWait = await consume(LIMITS.resetRequestIp, await clientIp());
  if (ipWait) return { error: tooMany(ipWait) };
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
  const token = String(form.get("token") ?? "");
  const password = String(form.get("password") ?? "");
  const confirm = String(form.get("confirm") ?? "");
  if (!validPassword(password)) return { error: PASSWORD_RULE, field: "password" };
  if (password !== confirm) return { error: "비밀번호가 서로 달라요.", field: "confirm" };

  const ip = await clientIp();
  const wait = await retryAfter(LIMITS.resetTokenIp, ip);
  if (wait) return { error: tooMany(wait) };
  try {
    await ownerAuth.api.resetPassword({ body: { newPassword: password, token } });
  } catch (e) {
    if (e instanceof APIError) {
      await hit(LIMITS.resetTokenIp, ip);
      return { error: "링크가 만료되었거나 잘못되었어요. 재설정 링크를 다시 요청해 주세요." };
    }
    throw e;
  }
  return { sent: true };
}

/** Settings → 비밀번호 변경. Signs out the owner's other devices. */
export async function changeOwnerPassword(current: string, next: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const s = await getOwnerSignIn();
  if (!s) return { ok: false, error: "다시 로그인해 주세요." };
  if (!validPassword(next)) return { ok: false, error: `새 비밀번호: ${PASSWORD_RULE}` };
  // A stolen session mustn't be able to guess the current password.
  const wait = await retryAfter(LIMITS.passwordUser, s.userId);
  if (wait) return { ok: false, error: tooMany(wait) };
  try {
    await ownerAuth.api.changePassword({
      body: { currentPassword: current, newPassword: next, revokeOtherSessions: true },
      headers: await headers(),
    });
  } catch (e) {
    if (e instanceof APIError) {
      await hit(LIMITS.passwordUser, s.userId);
      return { ok: false, error: "현재 비밀번호가 맞지 않아요." };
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
