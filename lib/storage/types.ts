/** Where uploaded images live. One driver per service: supabase.ts, local.ts. */
export interface ImageStore {
  readonly name: string;
  /** Save the bytes at `path` (e.g. "r/rest_1/dish-abc-x7.jpg") and return the URL to show. */
  put(path: string, bytes: Uint8Array, contentType: string): Promise<string>;
  /** Delete one stored image by its URL. Unknown URLs are ignored. */
  remove(url: string): Promise<void>;
  /** Delete everything under a folder ("r/rest_1/"). */
  removeFolder(prefix: string): Promise<void>;
  /** True when this URL points at an image this store holds. */
  owns(url: string): boolean;
}
