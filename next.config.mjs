/*
 * Directives that can't break any script, style or tracker: they stop the site
 * being framed, block plugins, and pin <base> and form targets to our origin.
 */
const enforcedCsp = [
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

/*
 * The full policy runs report-only until we've confirmed in the browser console
 * that nothing on the live site (Apollo in particular) violates it. Next.js
 * inlines its bootstrap scripts, hence 'unsafe-inline' without nonces.
 */
const reportOnlyCsp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://assets.apollo.io https://va.vercel-scripts.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self'",
  "connect-src 'self' https:",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: enforcedCsp },
  { key: "Content-Security-Policy-Report-Only", value: reportOnlyCsp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

import { fileURLToPath } from "node:url";

/** @type {import('next').NextConfig} */
const nextConfig = {
  /*
   * The only images are a 2 KB logo, so the optimizer buys nothing. Turning it
   * off removes the /_next/image endpoint, which carries the critical Next 14
   * advisories (RCE via SVG/AVIF, DoS) that have no 14.x fix.
   */
  images: { unoptimized: true },
  poweredByHeader: false,
  // Pin the tracing root to this repo, so a lockfile in a parent directory isn't mistaken for the workspace root.
  outputFileTracingRoot: fileURLToPath(new URL(".", import.meta.url)),
  experimental: {
    optimizePackageImports: ["next-mdx-remote", "gray-matter"],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
