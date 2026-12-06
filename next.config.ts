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
  async headers() {
    const prod = process.env.NODE_ENV === "production";
    // Next needs inline scripts for hydration, so script-src keeps 'unsafe-inline'; everything else is locked down. Rich text is sanitised on the server as well.
    const csp = [
      "default-src 'self'", "base-uri 'self'", "object-src 'none'", "frame-ancestors 'none'", "form-action 'self'",
      "img-src 'self' data: https:", "style-src 'self' 'unsafe-inline'", "font-src 'self' data:", "connect-src 'self'",
      `script-src 'self' 'unsafe-inline'${prod ? "" : " 'unsafe-eval'"}`,
    ].join("; ");
    return [{
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: csp },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
        ...(prod ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }] : []),
      ],
    }, {
      // admin screens are never cached or indexed
      source: "/admin/:path*",
      headers: [{ key: "Cache-Control", value: "no-store" }, { key: "X-Robots-Tag", value: "noindex, nofollow" }],
    }];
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
