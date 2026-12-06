/**
 * Shared rate-limiting helpers for Cloudflare Pages Functions.
 * Uses Cloudflare's Rate Limiting binding when available, with a per-isolate
 * in-memory sliding-window fallback when the binding is absent (e.g. local dev).
 */

const memoryBuckets = new Map();
const MAX_MEMORY_KEYS = 5000;

/**
 * Extract the best available client IP for rate-limit keying.
 * Falls back to a shared key in local dev when CF-Connecting-IP is absent.
 */
export function getClientIp(request) {
  return request.headers.get('CF-Connecting-IP') || 'local-dev';
}

function checkInMemoryLimit(key, limit, windowSeconds) {
  const now = Date.now();
  const cutoff = now - windowSeconds * 1000;

  if (memoryBuckets.size > MAX_MEMORY_KEYS) {
    for (const [k, timestamps] of memoryBuckets) {
      const recent = timestamps.filter((t) => t > cutoff);
      if (recent.length === 0) {
        memoryBuckets.delete(k);
      } else {
        memoryBuckets.set(k, recent);
      }
    }
  }

  const timestamps = (memoryBuckets.get(key) || []).filter((t) => t > cutoff);
  if (timestamps.length >= limit) {
    memoryBuckets.set(key, timestamps);
    return { allowed: false };
  }

  timestamps.push(now);
  memoryBuckets.set(key, timestamps);
  return { allowed: true };
}

/**
 * Check rate limit for the current request.
 * Uses the Cloudflare Rate Limiting binding if configured, otherwise falls back
 * to a per-isolate in-memory sliding window.
 */
export async function checkRateLimit(
  limiter,
  request,
  scope = 'default',
  { limit = 10, windowSeconds = 60 } = {}
) {
  const key = `${scope}:${getClientIp(request)}`;

  if (limiter && typeof limiter.limit === 'function') {
    try {
      const { success } = await limiter.limit({ key });
      return { allowed: Boolean(success) };
    } catch (err) {
      console.warn(`[RateLimit:${scope}] binding check failed, using memory fallback:`, err);
    }
  }

  return checkInMemoryLimit(key, limit, windowSeconds);
}

/**
 * Build a standard HTTP 429 JSON response with Retry-After header.
 */
export function rateLimitResponse(
  message = 'Too many requests. Please wait a minute and try again.',
  retryAfterSeconds = 60
) {
  return new Response(JSON.stringify({ error: message }), {
    status: 429,
    headers: {
      'Content-Type': 'application/json',
      'Retry-After': String(retryAfterSeconds),
    },
  });
}
