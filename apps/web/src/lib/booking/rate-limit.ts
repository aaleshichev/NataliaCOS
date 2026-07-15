import "server-only";

import { createHash } from "node:crypto";

type RateLimitRecord = {
  count: number;
  resetAt: number;
};

const globalRateLimitState = globalThis as typeof globalThis & {
  __natalyaBookingRateLimits?: Map<string, RateLimitRecord>;
};

const rateLimits =
  globalRateLimitState.__natalyaBookingRateLimits ??
  (globalRateLimitState.__natalyaBookingRateLimits = new Map<string, RateLimitRecord>());

const maximumRecords = 5_000;
let lastSweepAt = 0;

function sweepExpiredRecords(now: number) {
  if (now - lastSweepAt < 60_000 && rateLimits.size < maximumRecords) {
    return;
  }

  for (const [key, record] of rateLimits) {
    if (record.resetAt <= now) {
      rateLimits.delete(key);
    }
  }

  lastSweepAt = now;
}

function getRateLimitKey(scope: string, identifier: string): string {
  const identifierHash = createHash("sha256").update(identifier).digest("base64url").slice(0, 22);
  return `${scope}:${identifierHash}`;
}

export function getRequestIp(headers: Headers): string {
  return (
    headers.get("x-nf-client-connection-ip")?.trim() ||
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

export function checkRateLimit(input: {
  identifier: string;
  limit: number;
  scope: string;
  windowMilliseconds: number;
}) {
  const now = Date.now();
  sweepExpiredRecords(now);

  const key = getRateLimitKey(input.scope, input.identifier);
  const current = rateLimits.get(key);

  if (!current || current.resetAt <= now) {
    if (!current && rateLimits.size >= maximumRecords) {
      const oldestKey = rateLimits.keys().next().value as string | undefined;

      if (oldestKey) {
        rateLimits.delete(oldestKey);
      }
    }

    const resetAt = now + input.windowMilliseconds;
    rateLimits.set(key, { count: 1, resetAt });
    return { allowed: true, remaining: input.limit - 1, resetAt };
  }

  if (current.count >= input.limit) {
    return { allowed: false, remaining: 0, resetAt: current.resetAt };
  }

  current.count += 1;
  return { allowed: true, remaining: input.limit - current.count, resetAt: current.resetAt };
}
