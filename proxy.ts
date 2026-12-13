import { NextResponse, type NextRequest } from "next/server";
import { isSupportedLanguage } from "@/lib/i18n/languages";
import { paths } from "@/lib/paths";

/**
 * Guest language step, done here so it is a real 307 instead of a streamed
 * redirect: /menu/<slug> with a saved language → its menu; the menu and order
 * pages without one → the language screen. The pages repeat these checks as
 * a fallback.
 */

// Must match GUEST_LANGUAGE_COOKIE in lib/i18n/guest-language.ts (server-only, not importable here).
const LANG_COOKIE = "oaziz_lang";
const SLUG = "([a-z0-9]+(?:-[a-z0-9]+)*)";
const SLUG_ONLY = new RegExp(`^/menu/${SLUG}/?$`);
const NEEDS_LANGUAGE = new RegExp(`^/menu/${SLUG}/(menu|order)(/|$)`);

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasLanguage = isSupportedLanguage(request.cookies.get(LANG_COOKIE)?.value);

  const slugOnly = pathname.match(SLUG_ONLY);
  if (slugOnly && hasLanguage) {
    return NextResponse.redirect(new URL(paths.guest.menu(slugOnly[1]), request.url));
  }
  const needs = pathname.match(NEEDS_LANGUAGE);
  if (needs && !hasLanguage) {
    return NextResponse.redirect(new URL(paths.guest.restaurant(needs[1]), request.url));
  }
  return NextResponse.next();
}

export const config = {
  // Only guest routes need the language step.
  matcher: ["/menu/:path+"],
};
