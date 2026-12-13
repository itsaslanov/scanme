import { NextResponse, type NextRequest } from "next/server";
import { APP_FOLDER, appForHost, appUrl, isRootHost } from "@/lib/hosts";
import { isSupportedLanguage } from "@/lib/i18n/languages";

/**
 * Routes every request to one of the three apps by host.
 *
 * Every public path is prefixed with the app's folder, so a path can only ever
 * reach its own app: app.oaziz.kr/admin/x becomes /owner/admin/x, which does not
 * exist → 404. That is what keeps the admin tree unreachable from other hosts.
 */
export function proxy(request: NextRequest) {
  const host = request.headers.get("host");
  const app = appForHost(host);
  const { pathname, search } = request.nextUrl;

  if (!app) {
    // Bare root (oaziz.kr, localhost:3000) → owner panel.
    if (isRootHost(host)) {
      return NextResponse.redirect(appUrl("owner", `${pathname}${search}`));
    }
    return new NextResponse("Unknown host", { status: 404 });
  }

  if (app === "menu") {
    const redirect = guestLanguageRedirect(request);
    if (redirect) return redirect;
  }

  const url = request.nextUrl.clone();
  url.pathname = `/${APP_FOLDER[app]}${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

// Must match GUEST_LANGUAGE_COOKIE in lib/i18n/guest-language.ts (server-only, not importable here).
const LANG_COOKIE = "oaziz_lang";
const SLUG_ONLY = /^\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/;
const NEEDS_LANGUAGE = /^\/([a-z0-9]+(?:-[a-z0-9]+)*)\/(menu|order)(\/|$)/;

/**
 * Language step, done here so it is a real 307 instead of a streamed redirect:
 * /<slug> with a saved language → /<slug>/menu; menu/order without one → /<slug>.
 * The pages repeat these checks as a fallback.
 */
function guestLanguageRedirect(request: NextRequest): NextResponse | null {
  const { pathname } = request.nextUrl;
  const hasLanguage = isSupportedLanguage(request.cookies.get(LANG_COOKIE)?.value);

  const slugOnly = pathname.match(SLUG_ONLY);
  if (slugOnly && hasLanguage) {
    return NextResponse.redirect(appUrl("menu", `/${slugOnly[1]}/menu`));
  }
  const needs = pathname.match(NEEDS_LANGUAGE);
  if (needs && !hasLanguage) {
    return NextResponse.redirect(appUrl("menu", `/${needs[1]}`));
  }
  return null;
}

export const config = {
  // Skip Next internals and anything that looks like a file (public/ assets, favicon).
  matcher: ["/((?!_next/|.*\\..*).*)"],
};
