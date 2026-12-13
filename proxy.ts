import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";
import { isSupportedLanguage } from "@/lib/i18n/languages";
import { paths } from "@/lib/paths";

/**
 * Two jobs:
 *
 * 1. Sign-in gate (optimistic): owner panel and admin console pages without
 *    their session cookie go to the app's login. This only looks for the
 *    cookie; the pages and actions check the session for real (lib/data/session.ts).
 *
 * 2. Guest language step, done here so it is a real 307 instead of a streamed
 * redirect: /menu/<slug> with a saved language → its menu; the menu and order
 * pages without one → the language screen. The pages repeat these checks as
 * a fallback.
 */

// Must match OWNER_COOKIE_PREFIX / ADMIN_COOKIE_PREFIX in lib/auth.ts (server-only).
const OWNER_COOKIE_PREFIX = "oaziz-owner";
const ADMIN_COOKIE_PREFIX = "oaziz-admin";
const OWNER_PAGES = /^\/owner(\/(menu|qr|restaurant|settings)(\/|$)|\/?$)/;
const ADMIN_PAGES = /^\/admin(\/(restaurants|settings)(\/|$)|\/?$)/;

// Must match GUEST_LANGUAGE_COOKIE in lib/i18n/guest-language.ts (server-only, not importable here).
const LANG_COOKIE = "oaziz_lang";
const SLUG = "([a-z0-9]+(?:-[a-z0-9]+)*)";
const SLUG_ONLY = new RegExp(`^/menu/${SLUG}/?$`);
const NEEDS_LANGUAGE = new RegExp(`^/menu/${SLUG}/(menu|order)(/|$)`);

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (OWNER_PAGES.test(pathname) && !getSessionCookie(request, { cookiePrefix: OWNER_COOKIE_PREFIX })) {
    return NextResponse.redirect(new URL(paths.owner.login, request.url));
  }
  if (ADMIN_PAGES.test(pathname) && !getSessionCookie(request, { cookiePrefix: ADMIN_COOKIE_PREFIX })) {
    return NextResponse.redirect(new URL(paths.admin.login, request.url));
  }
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
  matcher: ["/menu/:path+", "/owner", "/owner/:path*", "/admin", "/admin/:path*"],
};
