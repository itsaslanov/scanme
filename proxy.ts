import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";
import { GUEST_LANGUAGE_COOKIE } from "@/lib/i18n/guest-language-cookie";
import { isSupportedLanguage } from "@/lib/i18n/languages";
import { paths } from "@/lib/paths";

/**
 * Two jobs:
 *
 * 1. Sign-in gate (optimistic): owner panel and admin console pages without
 *    their session cookie go to the app's login. This only looks for the
 *    cookie; the pages and actions check the session for real (lib/data/session.ts).
 *
 * 2. Guest language step. The language is in the URL (/menu/<slug>/<lang>), so
 *    guest pages never read the cookie and can be cached on the CDN. Only here:
 *    the QR target /menu/<slug> with a remembered language → that language's
 *    menu, as a real 307. Old URLs (/menu/<slug>/menu, …/order, …/language,
 *    from before the language moved into the URL) are sent to their new form.
 */

// Must match OWNER_COOKIE_PREFIX / ADMIN_COOKIE_PREFIX in lib/auth.ts (server-only).
const OWNER_COOKIE_PREFIX = "oaziz-owner";
const ADMIN_COOKIE_PREFIX = "oaziz-admin";
const OWNER_PAGES = /^\/owner(\/(menu|qr|restaurant|settings)(\/|$)|\/?$)/;
const ADMIN_PAGES = /^\/admin(\/(restaurants|settings)(\/|$)|\/?$)/;

const SLUG = "([a-z0-9]+(?:-[a-z0-9]+)*)";
const SLUG_ONLY = new RegExp(`^/menu/${SLUG}/?$`);
/** Pre-language-in-URL paths: /menu/<slug>/menu, /menu/<slug>/order(/staff), /menu/<slug>/language. */
const OLD_GUEST_PATH = new RegExp(`^/menu/${SLUG}/(menu|order|language)(/staff)?/?$`);

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (OWNER_PAGES.test(pathname) && !getSessionCookie(request, { cookiePrefix: OWNER_COOKIE_PREFIX })) {
    return NextResponse.redirect(new URL(paths.owner.login, request.url));
  }
  if (ADMIN_PAGES.test(pathname) && !getSessionCookie(request, { cookiePrefix: ADMIN_COOKIE_PREFIX })) {
    return NextResponse.redirect(new URL(paths.admin.login, request.url));
  }
  const saved = request.cookies.get(GUEST_LANGUAGE_COOKIE)?.value;
  const lang = isSupportedLanguage(saved) ? saved : null;

  const slugOnly = pathname.match(SLUG_ONLY);
  if (slugOnly && lang) {
    return NextResponse.redirect(new URL(paths.guest.menu(slugOnly[1], lang), request.url));
  }
  const old = pathname.match(OLD_GUEST_PATH);
  if (old) {
    const [, slug, page, staff] = old;
    const to = !lang
      ? paths.guest.restaurant(slug)
      : page === "order"
        ? staff
          ? paths.guest.staff(slug, lang)
          : paths.guest.order(slug, lang)
        : paths.guest.menu(slug, lang);
    return NextResponse.redirect(new URL(to, request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/menu/:path+", "/owner", "/owner/:path*", "/admin", "/admin/:path*"],
};
