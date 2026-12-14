"use server";

import { cookies } from "next/headers";
import { IS_HTTPS } from "@/lib/paths";
import { isOwnerLocale, OWNER_LOCALE_COOKIE } from "./index";

/** Switch the owner panel language (한국어 / English). The caller refreshes the page. */
export async function setOwnerLocale(locale: string): Promise<{ ok: boolean }> {
  if (!isOwnerLocale(locale)) return { ok: false };
  (await cookies()).set(OWNER_LOCALE_COOKIE, locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
    secure: IS_HTTPS,
    httpOnly: true,
  });
  return { ok: true };
}
