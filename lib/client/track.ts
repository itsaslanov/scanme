import type { LanguageCode, MenuEventType } from "@/lib/domain/types";
import { paths } from "@/lib/paths";

/**
 * Report a guest menu event (MenuEvent) to the server. Fire and forget:
 * sendBeacon survives the page closing and never delays the guest; fetch with
 * keepalive is the fallback. Failures are ignored, analytics must never break
 * the menu.
 */
export function track(slug: string, lang: LanguageCode, type: MenuEventType, dishId?: string): void {
  try {
    const body = JSON.stringify({ slug, lang, type, ...(dishId ? { dishId } : {}) });
    if (navigator.sendBeacon?.(paths.api.events, new Blob([body], { type: "application/json" }))) return;
    void fetch(paths.api.events, {
      method: "POST",
      body,
      keepalive: true,
      headers: { "Content-Type": "application/json" },
    }).catch(() => {});
  } catch {
    // No analytics is better than a broken menu.
  }
}

/**
 * Count a menu scan once per browser tab and restaurant, so reloading or
 * switching language isn't a new scan.
 */
export function trackScanOnce(slug: string, lang: LanguageCode): void {
  const key = `oaziz:scan:${slug}`;
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch {
    // Storage blocked (private mode): count it anyway.
  }
  track(slug, lang, "scan");
}
