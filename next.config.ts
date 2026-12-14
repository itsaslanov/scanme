import type { NextConfig } from "next";

/** Uploaded images on Supabase Storage (lib/storage) may be resized by next/image. */
function supabaseImages(): URL[] {
  const url = process.env.SUPABASE_URL;
  if (!url) return [];
  const bucket = process.env.SUPABASE_BUCKET || "menu-images";
  return [new URL(`${url.replace(/\/+$/, "")}/storage/v1/object/public/${bucket}/**`)];
}

const nextConfig: NextConfig = {
  images: {
    remotePatterns: supabaseImages(),
  },
  experimental: {
    agentFeedback: true,
    // Three root layouts (menu/, owner/, admin/) → no single layout for a 404.
    globalNotFound: true,
  },
  cacheComponents: true,
  // The idle "N" badge sat on the guest bottom bars on phone-sized screens. Errors still show.
  devIndicators: false,
  // One domain, three apps by path (lib/paths.ts). The bare domain opens /qr, every
  // restaurant's table card. Temporary (307), so browsers don't cache it and it can change later.
  async redirects() {
    return [{ source: "/", destination: "/qr", permanent: false }];
  },
  partialPrefetching: true,
  turbopack: {
    // A stray package-lock.json in the home folder confuses root detection.
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
