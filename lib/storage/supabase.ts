import type { ImageStore } from "./types";

/**
 * Supabase Storage through its REST API (no SDK needed for upload/delete).
 * Server-only: uses the service role key, which bypasses row-level security.
 * The bucket is public-read, so guests load images straight from Supabase's CDN.
 */
export function createSupabaseStore(projectUrl: string, serviceKey: string, bucket: string): ImageStore {
  const base = projectUrl.replace(/\/+$/, "");
  const publicPrefix = `${base}/storage/v1/object/public/${bucket}/`;
  const auth = authHeaders(serviceKey);

  async function call(path: string, init: RequestInit): Promise<Response> {
    const res = await fetch(`${base}/storage/v1/${path}`, { ...init, headers: { ...auth, ...init.headers } });
    if (!res.ok) throw new Error(`Supabase Storage ${init.method} ${path}: ${res.status} ${await res.text()}`);
    return res;
  }

  const pathOf = (url: string) => (url.startsWith(publicPrefix) ? decodeURIComponent(url.slice(publicPrefix.length)) : null);

  return {
    name: `Supabase Storage (${bucket})`,

    async put(path, bytes, contentType) {
      await call(`object/${bucket}/${path}`, {
        method: "POST",
        // Each upload gets a new file name, so it can be cached for a year.
        headers: { "Content-Type": contentType, "cache-control": "max-age=31536000", "x-upsert": "true" },
        body: bytes as unknown as BodyInit,
      });
      return publicPrefix + path;
    },

    async remove(url) {
      const path = pathOf(url);
      if (!path) return;
      await call(`object/${bucket}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prefixes: [path] }),
      });
    },

    async removeFolder(prefix) {
      const res = await call(`object/list/${bucket}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prefix, limit: 1000 }),
      });
      const files = ((await res.json()) as { name: string; id: string | null }[]).filter((f) => f.id);
      if (files.length === 0) return;
      await call(`object/${bucket}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prefixes: files.map((f) => prefix + f.name) }),
      });
    },

    owns: (url) => url.startsWith(publicPrefix),
  };
}

/**
 * Supabase has two kinds of server key: the legacy service_role JWT ("eyJ…"),
 * sent as both apikey and Bearer token, and the newer secret key
 * ("sb_secret_…"), which is not a JWT and goes in the apikey header only.
 */
function authHeaders(key: string): Record<string, string> {
  return key.startsWith("sb_secret_") ? { apikey: key } : { apikey: key, Authorization: `Bearer ${key}` };
}

/** Create the public bucket if it doesn't exist yet (used by `npm run photos`). */
export async function ensureSupabaseBucket(projectUrl: string, serviceKey: string, bucket: string): Promise<"created" | "exists"> {
  const base = projectUrl.replace(/\/+$/, "");
  const headers = { ...authHeaders(serviceKey), "Content-Type": "application/json" };
  const got = await fetch(`${base}/storage/v1/bucket/${bucket}`, { headers });
  if (got.ok) return "exists";
  const res = await fetch(`${base}/storage/v1/bucket`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      id: bucket,
      name: bucket,
      public: true,
      file_size_limit: 2 * 1024 * 1024,
      allowed_mime_types: ["image/jpeg", "image/png", "image/webp"],
    }),
  });
  if (!res.ok) throw new Error(`Could not create bucket "${bucket}": ${res.status} ${await res.text()}`);
  return "created";
}
