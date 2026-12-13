"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { PROTOCOL } from "@/lib/hosts";
import { GUEST_LANGUAGE_COOKIE, GUEST_LANGUAGE_MAX_AGE } from "./guest-language";
import { isSupportedLanguage } from "./languages";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Save the guest's language (01 / 02) and go to the menu. */
export async function chooseGuestLanguage(slug: string, lang: string) {
  if (!isSupportedLanguage(lang)) throw new Error("Unsupported language");
  if (!SLUG.test(slug)) throw new Error("Invalid slug");

  (await cookies()).set(GUEST_LANGUAGE_COOKIE, lang, {
    path: "/",
    maxAge: GUEST_LANGUAGE_MAX_AGE,
    sameSite: "lax",
    secure: PROTOCOL === "https",
    httpOnly: false,
  });
  // Public path: the browser is on menu.<root>, proxy rewrites it.
  redirect(`/${slug}/menu`);
}
