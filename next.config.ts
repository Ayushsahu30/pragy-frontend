import type { NextConfig } from "next";

// Where /api/... calls are forwarded. Locally the backend on port 4000; on
// Vercel set API_PROXY_TARGET (or NEXT_PUBLIC_API_URL) to the Railway address.
const backendUrl = (process.env.API_PROXY_TARGET ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(
  /\/+$/,
  "",
);

/** The real website address, e.g. https://acenshun.com (no slash at the end). */
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");

/** The address the site had before the domain was bought. */
const OLD_VERCEL_HOST = "pragy-frontend-zeta.vercel.app";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // The browser only ever talks to this website. Login calls to /api/... are
  // passed on to the backend, so the login cookie is set on this website's
  // own address (browsers block cookies between two different sites).
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${backendUrl}/:path*` }];
  },
  // Once NEXT_PUBLIC_SITE_URL is the real domain, visitors of the old Vercel
  // address are sent there, keeping the page they asked for. Logins only work
  // on one address (Google returns to it), so everyone should use the same one.
  async redirects() {
    if (!siteUrl || new URL(siteUrl).hostname.endsWith(".vercel.app")) return [];
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: OLD_VERCEL_HOST }],
        destination: `${siteUrl}/:path*`,
        permanent: false,
      },
    ];
  },
  // Only the live site may appear in search results. Vercel sets VERCEL_ENV to
  // "preview" for staging.acenshun.com and other test copies of the site.
  // The hidden coaching plans page is never listed, on any copy of the site.
  //
  // Every page also gets basic browser protections: no other site may show our
  // pages inside a frame (stops click-jacking tricks), no guessing file types,
  // only the site name is passed on when a visitor follows a link elsewhere, and
  // no camera, microphone or location access. /api/... answers come from the
  // backend, which sets its own (stricter) protections.
  async headers() {
    const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
    const security = {
      source: "/((?!api/).*)",
      headers: [
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
      ],
    };
    if (process.env.VERCEL_ENV === "production") return [security, { source: "/coaching-plans/:path*", headers: noindex }];
    return [security, { source: "/:path*", headers: noindex }];
  },
};

export default nextConfig;
