"use server";

import { cookies } from "next/headers";
import { IS_HTTPS } from "@/lib/paths";
import { GUEST_LANGUAGE_COOKIE, GUEST_LANGUAGE_MAX_AGE } from "./guest-language";
import { isSupportedLanguage } from "./languages";

/**
 * Save the guest's language (01 / 02). Navigation is done by the caller with
 * the Next router: a redirect() in a server action caused full page loads
 * (see AGENTS feedback notes).
 */
export async function saveGuestLanguage(lang: string): Promise<{ ok: boolean }> {
  if (!isSupportedLanguage(lang)) return { ok: false };
  (await cookies()).set(GUEST_LANGUAGE_COOKIE, lang, {
    path: "/",
    maxAge: GUEST_LANGUAGE_MAX_AGE,
    sameSite: "lax",
    secure: IS_HTTPS,
    httpOnly: false,
  });
  return { ok: true };
}
