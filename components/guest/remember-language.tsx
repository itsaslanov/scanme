"use client";

import { useEffect } from "react";
import type { LanguageCode } from "@/lib/domain/types";
import { GUEST_LANGUAGE_COOKIE, GUEST_LANGUAGE_MAX_AGE } from "@/lib/i18n/guest-language-cookie";

/**
 * Remembers the language of the page being viewed, so the next QR scan opens
 * the menu in it (proxy.ts). Done in the browser: a server write would make
 * the page uncacheable.
 */
export function RememberLanguage({ lang }: { lang: LanguageCode }) {
  useEffect(() => {
    const secure = window.location.protocol === "https:" ? "; secure" : "";
    document.cookie = `${GUEST_LANGUAGE_COOKIE}=${lang}; path=/; max-age=${GUEST_LANGUAGE_MAX_AGE}; samesite=lax${secure}`;
  }, [lang]);
  return null;
}
