import "server-only";
import { headers } from "next/headers";

/**
 * Small fixed-window rate limiter.
 *
 * In-memory, so limits are per server instance. That is a reasonable first line of
 * defence on Vercel, but for strict guarantees back it with a shared store
 * (e.g. Upstash Redis via the Vercel Marketplace) — see README "Hardening".
 */
const buckets = new Map<string, { count: number; reset: number }>();

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  if (buckets.size > 10_000) {
    for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
  }
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  b.count += 1;
  return b.count <= limit;
}

export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}
