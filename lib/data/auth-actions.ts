"use server";

import { isSupportedLanguage } from "@/lib/i18n/languages";
import { getPlatformSettings } from "./platform";
import { paths } from "@/lib/paths";

/**
 * Owner auth forms. Placeholders until Better Auth (email + password,
 * Google) lands: they validate input the same way, then continue as the
 * demo owner. Errors are Korean, shown inline.
 *
 * On success they return `redirectTo` and the form navigates with the Next
 * router; a redirect() in a server action caused full page loads.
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

export async function signIn(_prev: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!EMAIL.test(email)) return { error: "이메일 주소를 확인해 주세요.", field: "email" };
  if (!password) return { error: "비밀번호를 입력해 주세요.", field: "password" };
  // TODO(better-auth): auth.api.signInEmail({ email, password, rememberMe })
  return { redirectTo: paths.owner.menu };
}

export async function signUp(_prev: FormState, form: FormData): Promise<FormState> {
  if (!(await getPlatformSettings()).openSignups) {
    return { error: "지금은 새 매장 등록을 받지 않아요. 잠시 후 다시 시도해 주세요." };
  }
  const name = String(form.get("restaurantName") ?? "").trim();
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const menuLanguage = String(form.get("menuLanguage") ?? "");
  if (!name) return { error: "매장 이름을 입력해 주세요.", field: "restaurantName" };
  if (!EMAIL.test(email)) return { error: "이메일 주소를 확인해 주세요.", field: "email" };
  if (password.length < 8 || !/\d/.test(password)) {
    return { error: "8자 이상, 숫자를 포함해 주세요", field: "password" };
  }
  if (!isSupportedLanguage(menuLanguage)) return { error: "메뉴 언어를 선택해 주세요.", field: "menuLanguage" };
  if (form.get("terms") !== "on") return { error: "약관에 동의해 주세요.", field: "terms" };
  // TODO(better-auth): create User (owner) + Restaurant (slug from name, status active)
  return { redirectTo: paths.owner.menu };
}

export async function requestPasswordReset(_prev: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim();
  if (!EMAIL.test(email)) return { error: "이메일 주소를 확인해 주세요.", field: "email" };
  // TODO(better-auth): auth.api.forgetPassword({ email, redirectTo }) — always "sent" to avoid account probing.
  return { sent: true };
}
