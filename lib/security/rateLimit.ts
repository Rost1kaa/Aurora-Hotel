type Bucket = {
  count: number;
  resetAt: number;
};

const buckets = new Map<string, Bucket>();
const SWEEP_INTERVAL_MS = 60_000;
const MAX_TRACKED_BUCKETS = 20_000;
let lastSweepAt = 0;

export type RateLimitRule = {
  key: string;
  limit: number;
  windowMs: number;
};

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfter: number;
  limit: number;
  windowMs: number;
  key: string;
};

export type RateLimitManyResult = {
  allowed: boolean;
  results: RateLimitResult[];
  blocked?: RateLimitResult;
};

function normalizeKey(key: string): string {
  const normalized = key.trim().toLowerCase();
  return normalized || "unknown";
}

function sweepBuckets(now: number) {
  if (now - lastSweepAt < SWEEP_INTERVAL_MS) {
    return;
  }

  lastSweepAt = now;

  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) {
      buckets.delete(key);
    }
  }

  if (buckets.size <= MAX_TRACKED_BUCKETS) {
    return;
  }

  const sortedByReset = [...buckets.entries()].sort((a, b) => a[1].resetAt - b[1].resetAt);
  const overflow = buckets.size - MAX_TRACKED_BUCKETS;

  for (let index = 0; index < overflow; index += 1) {
    buckets.delete(sortedByReset[index][0]);
  }
}

export function rateLimit(options: RateLimitRule): RateLimitResult {
  const limit = Math.max(1, Math.trunc(options.limit));
  const windowMs = Math.max(1_000, Math.trunc(options.windowMs));
  const key = normalizeKey(options.key);
  const now = Date.now();
  sweepBuckets(now);
  const current = buckets.get(key);

  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, retryAfter: 0, limit, windowMs, key };
  }

  if (current.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfter: Math.ceil((current.resetAt - now) / 1000),
      limit,
      windowMs,
      key,
    };
  }

  current.count += 1;
  buckets.set(key, current);

  return {
    allowed: true,
    remaining: Math.max(limit - current.count, 0),
    retryAfter: 0,
    limit,
    windowMs,
    key,
  };
}

export function rateLimitMany(rules: RateLimitRule[]): RateLimitManyResult {
  const results: RateLimitResult[] = [];

  for (const rule of rules) {
    const result = rateLimit(rule);
    results.push(result);

    if (!result.allowed) {
      return {
        allowed: false,
        results,
        blocked: result,
      };
    }
  }

  return {
    allowed: true,
    results,
  };
}
