"use server";

import { cookies } from "next/headers";
import { PROTOCOL } from "@/lib/hosts";
import { GUEST_LANGUAGE_COOKIE, GUEST_LANGUAGE_MAX_AGE } from "./guest-language";
import { isSupportedLanguage } from "./languages";

/**
 * Save the guest's language (01 / 02). Navigation is done by the caller with
 * the Next router: a redirect() here would cause a full page load behind our
 * host-rewriting proxy.
 */
export async function saveGuestLanguage(lang: string): Promise<{ ok: boolean }> {
  if (!isSupportedLanguage(lang)) return { ok: false };
  (await cookies()).set(GUEST_LANGUAGE_COOKIE, lang, {
    path: "/",
    maxAge: GUEST_LANGUAGE_MAX_AGE,
    sameSite: "lax",
    secure: PROTOCOL === "https",
    httpOnly: false,
  });
  return { ok: true };
}
