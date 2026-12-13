import "server-only";
import { randomBytes } from "node:crypto";
import { createLocalStore } from "./local";
import { createSupabaseStore } from "./supabase";
import type { ImageStore } from "./types";

/**
 * Uploaded images (dish photos, restaurant cover and logo).
 *
 * With SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY set, they go to Supabase
 * Storage (bucket SUPABASE_BUCKET, default "menu-images"); otherwise to
 * ./uploads on this machine. Each upload gets a new file name, so URLs never
 * change content and can be cached for good; the old file is deleted.
 * Guests see them through next/image, which resizes them for the screen.
 */

export const DEFAULT_BUCKET = "menu-images";

let store: ImageStore | undefined;

export function getImageStore(): ImageStore {
  if (!store) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    store = url && key ? createSupabaseStore(url, key, process.env.SUPABASE_BUCKET || DEFAULT_BUCKET) : createLocalStore();
  }
  return store;
}

/** Largest image accepted after the browser's resize (a 1600px JPEG is well under this). */
const MAX_BYTES = 1_500_000;

const TYPES: Record<string, { ext: string; magic: (b: Uint8Array) => boolean }> = {
  "image/jpeg": { ext: "jpg", magic: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  "image/png": { ext: "png", magic: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  "image/webp": {
    ext: "webp",
    magic: (b) => String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP",
  },
};

/** Decode and check a data URL from the browser. The bytes must really be the image type they claim. */
export function decodeImage(dataUrl: string): { bytes: Uint8Array; contentType: string; ext: string } | null {
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!m) return null;
  const type = TYPES[m[1]];
  const bytes = new Uint8Array(Buffer.from(m[2], "base64"));
  if (bytes.length === 0 || bytes.length > MAX_BYTES || !type.magic(bytes)) return null;
  return { bytes, contentType: m[1], ext: type.ext };
}

/** Folder for one restaurant's images, so they can be removed together. */
export const restaurantFolder = (restaurantId: string) => `r/${restaurantId}/`;

/**
 * Store an image for a restaurant and return its URL, or null when the data
 * isn't a valid image. `name` is a short label such as "dish-<id>" or "cover".
 */
export async function saveImage(restaurantId: string, name: string, dataUrl: string): Promise<string | null> {
  const img = decodeImage(dataUrl);
  if (!img) return null;
  const file = `${restaurantFolder(restaurantId)}${name}-${randomBytes(4).toString("hex")}.${img.ext}`;
  return getImageStore().put(file, img.bytes, img.contentType);
}

/** Delete a replaced or removed image. Best effort: a leftover file is harmless, a failed save is not. */
export async function discardImage(url: string | null | undefined): Promise<void> {
  if (!url) return;
  const s = getImageStore();
  if (!s.owns(url)) return;
  await s.remove(url).catch((e) => console.warn("[storage] could not delete", url, e instanceof Error ? e.message : e));
}

/** Delete all of a restaurant's images (restaurant deleted). Best effort. */
export async function discardRestaurantImages(restaurantId: string): Promise<void> {
  await getImageStore()
    .removeFolder(restaurantFolder(restaurantId))
    .catch((e) => console.warn("[storage] could not delete folder", restaurantId, e instanceof Error ? e.message : e));
}
