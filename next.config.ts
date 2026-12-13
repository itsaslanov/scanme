import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
    // Three root layouts (menu/, owner/, admin/) → no single layout for a 404.
    globalNotFound: true,
  },
  cacheComponents: true,
  // One domain, three apps by path (lib/paths.ts). The bare domain opens the owner panel.
  async redirects() {
    return [{ source: "/", destination: "/owner", permanent: false }];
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
