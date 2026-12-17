/**
 * Fixed-window rate limit kept in memory.
 *
 * Limits: each serverless instance has its own memory, and instances are recycled, so
 * this only slows down a single client hammering one warm instance. It is a first line
 * of defense next to Turnstile, not a guarantee. For a hard limit, move the counter to
 * a shared store (Vercel KV / Upstash Redis).
 */
export interface RateLimiter {
  /** Records a hit for `key`; returns false when the key is over the limit. */
  hit(key: string, now: number): boolean;
}

export function createRateLimiter({
  limit,
  windowMs,
}: {
  limit: number;
  windowMs: number;
}): RateLimiter {
  const hits = new Map<string, { count: number; resetAt: number }>();

  return {
    hit(key, now) {
      // Drop expired entries so the map can't grow without bound.
      if (hits.size > 5000) {
        for (const [k, entry] of hits) if (entry.resetAt <= now) hits.delete(k);
      }
      const entry = hits.get(key);
      if (!entry || entry.resetAt <= now) {
        hits.set(key, { count: 1, resetAt: now + windowMs });
        return true;
      }
      entry.count += 1;
      return entry.count <= limit;
    },
  };
}
