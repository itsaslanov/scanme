import { readFile } from "node:fs/promises";
import { localFile } from "@/lib/storage/local";

/**
 * Serves images saved to ./uploads when no Supabase keys are set (local
 * development). File names are unique per upload, so they're cached for good.
 */
const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

export async function GET(_req: Request, ctx: RouteContext<"/uploads/[...path]">) {
  const { path } = await ctx.params;
  const file = localFile(path.join("/"));
  const type = TYPES[path.at(-1)?.split(".").pop() ?? ""];
  if (!file || !type) return new Response("Not found", { status: 404 });
  try {
    const body = await readFile(file);
    return new Response(body, {
      headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable" },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
