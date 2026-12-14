/**
 * The guest's last-used language. The menu's language is in its URL
 * (/menu/<slug>/<lang>); this cookie only remembers it, so the next QR scan
 * (/menu/<slug>) can skip the language screen (proxy.ts redirects).
 *
 * Written in the browser by <RememberLanguage> on every guest page, never read
 * by pages: a page that read it could not be cached on the CDN.
 * Host-only (no Domain), shared by all restaurants. Safe to import anywhere.
 */
export const GUEST_LANGUAGE_COOKIE = "oaziz_lang";
export const GUEST_LANGUAGE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year
