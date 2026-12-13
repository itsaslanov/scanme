import { createHash } from "node:crypto";

/**
 * Fingerprint of the text a translation was made from. Stored with each
 * translation; when the owner edits the source, the fingerprint changes and the
 * translation is redone. Shared by the app and the seed (no server-only import).
 */
export function sourceHash(parts: readonly (string | readonly string[])[]): string {
  return createHash("sha256").update(JSON.stringify(parts)).digest("base64url").slice(0, 22);
}

export const dishSourceHash = (d: { name: string; description: string; ingredients: readonly string[] }) =>
  sourceHash(["dish", d.name, d.description, d.ingredients]);

export const categorySourceHash = (c: { name: string }) => sourceHash(["category", c.name]);

export const latinSourceHash = (r: { name: string; areaLabel: string }) => sourceHash(["latin", r.name, r.areaLabel]);
