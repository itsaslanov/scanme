/**
 * One deployment, three apps. Each app is picked by the request host and
 * lives in its own top-level folder under app/.
 *
 *   menu.<root>   → app/menu    (guest menu)
 *   app.<root>    → app/owner   (owner panel)
 *   admin.<root>  → app/admin   (super admin)
 *
 * Root domain comes from NEXT_PUBLIC_ROOT_DOMAIN: "oaziz.kr" in production,
 * "localhost:3000" in dev (browsers resolve *.localhost to 127.0.0.1).
 *
 * Safe to import from proxy, server and client code.
 */

export type AppName = "menu" | "owner" | "admin";

/** Subdomain label per app. */
const SUBDOMAIN: Record<AppName, string> = {
  menu: "menu",
  owner: "app",
  admin: "admin",
};

/** Folder under app/ that holds each app's routes. */
export const APP_FOLDER: Record<AppName, string> = {
  menu: "menu",
  owner: "owner",
  admin: "admin",
};

export const ROOT_DOMAIN = (
  process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "localhost:3000"
).toLowerCase();

export const PROTOCOL = ROOT_DOMAIN.startsWith("localhost") ? "http" : "https";

/** Host (with port, if any) of an app, e.g. "menu.localhost:3000". */
export function hostFor(app: AppName): string {
  return `${SUBDOMAIN[app]}.${ROOT_DOMAIN}`;
}

/** Absolute URL in an app, e.g. appUrl("menu", "/hanok-kitchen"). */
export function appUrl(app: AppName, path = "/"): string {
  return `${PROTOCOL}://${hostFor(app)}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Which app a Host header belongs to, or null for the bare root / unknown hosts. */
export function appForHost(host: string | null): AppName | null {
  if (!host) return null;
  const h = host.toLowerCase();
  for (const app of Object.keys(SUBDOMAIN) as AppName[]) {
    if (h === hostFor(app)) return app;
  }
  return null;
}

export function isRootHost(host: string | null): boolean {
  return host?.toLowerCase() === ROOT_DOMAIN;
}

/** Guest menu link without protocol, as printed on QR pages: "menu.oaziz.kr/hanok-kitchen". */
export function displayMenuLink(slug: string): string {
  return `${hostFor("menu")}/${slug}`;
}
