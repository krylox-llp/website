import type { NextRequest } from "next/server";

type Window = { count: number; resetAt: number };

/**
 * Fixed-window rate limiter held in memory.
 *
 * On Vercel each serverless instance has its own memory, so this caps a single
 * client hammering one warm instance, not the fleet as a whole. It stops casual
 * scripted spam; a Vercel Firewall rate-limit rule on /api/* is the hard limit.
 */
export function createRateLimiter({ limit, windowMs }: { limit: number; windowMs: number }) {
  const windows = new Map<string, Window>();

  return function isRateLimited(key: string): boolean {
    const now = Date.now();

    // Drop expired windows so the map can't grow without bound.
    if (windows.size > 5_000) {
      windows.forEach((w, k) => {
        if (w.resetAt <= now) windows.delete(k);
      });
    }

    const current = windows.get(key);
    if (!current || current.resetAt <= now) {
      windows.set(key, { count: 1, resetAt: now + windowMs });
      return false;
    }
    current.count += 1;
    return current.count > limit;
  };
}

/** The caller's IP as reported by Vercel's edge, or "unknown". */
export function clientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}
