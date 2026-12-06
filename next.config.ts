import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Old domains -> canonical site. Path-level mapping from the old URLs is added once the old sitemap is available.
  async redirects() {
    return ["asmantmasr.com", "www.asmantmasr.com", "old.cementegypt.com"].map((host) => ({
      source: "/:path*",
      has: [{ type: "host" as const, value: host }],
      destination: "https://cementegypt.com/:path*",
      permanent: true,
    }));
  },
  // Admin-uploaded images live on the API; the site serves them from its own origin.
  async rewrites() {
    return {
      // Home B is the home page: /ar and /en render it while the URL stays clean (the old Main home stays in the code, reachable by removing this rule).
      beforeFiles: [{ source: "/:lang(ar|en)", destination: "/:lang/home-b" }],
      afterFiles: [{ source: "/uploads/:file", destination: `${process.env.CE_API_URL ?? "http://localhost:6016"}/uploads/:file` }],
      fallback: [],
    };
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
