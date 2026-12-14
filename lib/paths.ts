/**
 * Every URL in the product, in one place. One domain, three apps by path:
 *
 *   /menu/<slug>/…   guest menu (the QR code opens /menu/<slug>; the
 *                    menu itself is /menu/<slug>/<lang>)
 *   /owner/…         owner panel
 *   /admin/…         super admin
 *   /qr              every restaurant's table card
 *   /                → /qr (next.config redirects)
 *
 * Safe to import from proxy, server and client code.
 */

export const paths = {
  guest: {
    home: "/menu",
    /** Test page: every restaurant's table card; a card opens that restaurant's menu. */
    directory: "/qr",
    /** QR target: language screen on first visit, the last-used language's menu afterwards (proxy). */
    restaurant: (slug: string) => `/menu/${slug}`,
    /**
     * The language is in the URL, so each page depends on its URL alone and
     * can be cached on the CDN per language ("/menu/hanok-kitchen/ru").
     */
    menu: (slug: string, lang: string) => `/menu/${slug}/${lang}`,
    order: (slug: string, lang: string) => `/menu/${slug}/${lang}/order`,
    staff: (slug: string, lang: string) => `/menu/${slug}/${lang}/order/staff`,
  },
  owner: {
    home: "/owner",
    login: "/owner/login",
    signup: "/owner/signup",
    forgotPassword: "/owner/forgot-password",
    /** Opened from the reset link: ?token=… */
    resetPassword: "/owner/reset-password",
    menu: "/owner/menu",
    qr: "/owner/qr",
    restaurant: "/owner/restaurant",
    settings: "/owner/settings",
  },
  api: {
    /** Guest menu analytics (POST, sendBeacon). */
    events: "/api/events",
  },
  admin: {
    home: "/admin",
    login: "/admin/login",
    verify: "/admin/login/verify",
    restaurants: "/admin/restaurants",
    settings: "/admin/settings",
  },
} as const;

/**
 * Public origin, for absolute links (the QR code). Set NEXT_PUBLIC_SITE_URL
 * in production; on Vercel it falls back to the project's production domain,
 * locally to http://localhost:3000.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/+$/, "");

export const IS_HTTPS = SITE_URL.startsWith("https://");

/** "https://oaziz.kr/menu/hanok-kitchen" */
export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path}`;
}

/** Same, without the protocol, for display: "oaziz.kr/menu/hanok-kitchen". */
export function displayUrl(path: string): string {
  return absoluteUrl(path).replace(/^https?:\/\//, "");
}
