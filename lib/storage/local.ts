import { mkdir, rm, writeFile } from "node:fs/promises";
import { join, resolve, sep } from "node:path";
import type { ImageStore } from "./types";

/**
 * Images on this machine's disk, in ./uploads (not in git), served by
 * app/uploads/[...path]/route.ts. For local development without Supabase keys.
 */
export const LOCAL_UPLOAD_DIR = resolve(process.cwd(), "uploads");
const URL_PREFIX = "/uploads/";

/** Absolute file path for a URL path, or null if it would escape the uploads folder. */
export function localFile(relative: string): string | null {
  const full = resolve(LOCAL_UPLOAD_DIR, relative);
  return full.startsWith(LOCAL_UPLOAD_DIR + sep) ? full : null;
}

export function createLocalStore(): ImageStore {
  return {
    name: "local disk (./uploads)",

    async put(path, bytes) {
      const file = localFile(path);
      if (!file) throw new Error(`Bad upload path: ${path}`);
      await mkdir(join(file, ".."), { recursive: true });
      await writeFile(file, bytes);
      return URL_PREFIX + path;
    },

    async remove(url) {
      const file = url.startsWith(URL_PREFIX) ? localFile(url.slice(URL_PREFIX.length)) : null;
      if (file) await rm(file, { force: true });
    },

    async removeFolder(prefix) {
      const dir = localFile(prefix);
      if (dir) await rm(dir, { recursive: true, force: true });
    },

    owns: (url) => url.startsWith(URL_PREFIX),
  };
}
