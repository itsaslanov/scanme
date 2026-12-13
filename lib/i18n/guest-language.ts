import "server-only";
import { cookies } from "next/headers";
import type { LanguageCode } from "@/lib/domain/types";
import { isSupportedLanguage } from "./languages";

/**
 * The guest's chosen language lives in a cookie on the menu host only
 * (no Domain attribute → host-only), shared across all restaurants, so the
 * server can render the translated menu on first paint.
 */
export const GUEST_LANGUAGE_COOKIE = "oaziz_lang";
export const GUEST_LANGUAGE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

/** The saved language, or null if the guest hasn't picked one yet. */
export async function readGuestLanguage(): Promise<LanguageCode | null> {
  const value = (await cookies()).get(GUEST_LANGUAGE_COOKIE)?.value;
  return isSupportedLanguage(value) ? value : null;
}
