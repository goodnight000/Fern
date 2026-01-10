import { NextRequest, NextResponse } from 'next/server';

/**
 * Rate Limiter Configuration
 */
export interface RateLimitConfig {
  /**
   * Time window in milliseconds
   */
  windowMs: number;
  /**
   * Maximum number of requests per window
   */
  max: number;
  /**
   * Custom identifier function (defaults to IP address)
   */
  keyGenerator?: (request: NextRequest) => string;
  /**
   * Skip rate limiting for certain requests
   */
  skip?: (request: NextRequest) => boolean;
  /**
   * Custom handler for rate limit exceeded
   */
  handler?: (request: NextRequest) => NextResponse;
}

/**
 * Token bucket entry
 */
interface TokenBucket {
  tokens: number;
  lastRefill: number;
}

/**
 * In-memory rate limiter using token bucket algorithm
 *
 * This implementation provides per-client rate limiting with automatic token refill.
 * For production use with multiple server instances, consider upgrading to Redis-based
 * rate limiting for distributed state management.
 *
 * @example
 * ```typescript
 * const limiter = createRateLimiter({
 *   windowMs: 60 * 1000, // 1 minute
 *   max: 100, // 100 requests per minute
 * });
 *
 * const response = await limiter.check(request);
 * if (response) {
 *   return response; // Rate limit exceeded
 * }
 * ```
 */
export class RateLimiter {
  private store = new Map<string, TokenBucket>();
  private config: Required<RateLimitConfig>;
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor(config: RateLimitConfig) {
    this.config = {
      windowMs: config.windowMs,
      max: config.max,
      keyGenerator: config.keyGenerator || this.defaultKeyGenerator,
      skip: config.skip || (() => false),
      handler: config.handler || this.defaultHandler,
    };

    // Clean up expired entries every 5 minutes
    this.startCleanup();
  }

  /**
   * Default key generator uses IP address and user agent
   */
  private defaultKeyGenerator(request: NextRequest): string {
    const forwarded = request.headers.get('x-forwarded-for');
    const ip = forwarded?.split(',')[0]?.trim() ||
               request.headers.get('x-real-ip') ||
               'unknown';

    // Include user agent to prevent simple IP rotation attacks
    const userAgent = request.headers.get('user-agent') || 'unknown';

    return `${ip}:${userAgent.substring(0, 50)}`;
  }

  /**
   * Default handler returns 429 Too Many Requests
   */
  private defaultHandler(_request: NextRequest): NextResponse {
    return NextResponse.json(
      {
        error: 'Too Many Requests',
        message: 'Rate limit exceeded. Please try again later.',
        retryAfter: Math.ceil(this.config.windowMs / 1000),
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(Math.ceil(this.config.windowMs / 1000)),
          'X-RateLimit-Limit': String(this.config.max),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': String(
            Math.ceil((Date.now() + this.config.windowMs) / 1000)
          ),
        },
      }
    );
  }

  /**
   * Check if request should be rate limited
   *
   * @returns NextResponse if rate limit exceeded, null otherwise
   */
  async check(request: NextRequest): Promise<NextResponse | null> {
    // Skip if configured
    if (this.config.skip(request)) {
      return null;
    }

    const key = this.config.keyGenerator(request);
    const now = Date.now();

    let bucket = this.store.get(key);

    if (!bucket) {
      // First request from this client
      bucket = {
        tokens: this.config.max - 1,
        lastRefill: now,
      };
      this.store.set(key, bucket);
      return null;
    }

    // Calculate tokens to refill based on elapsed time
    const elapsed = now - bucket.lastRefill;
    const refillRate = this.config.max / this.config.windowMs;
    const tokensToAdd = Math.floor(elapsed * refillRate);

    if (tokensToAdd > 0) {
      bucket.tokens = Math.min(this.config.max, bucket.tokens + tokensToAdd);
      bucket.lastRefill = now;
    }

    // Check if request can proceed
    if (bucket.tokens > 0) {
      bucket.tokens--;
      return null;
    }

    // Rate limit exceeded
    return this.config.handler(request);
  }

  /**
   * Get current rate limit status for a request
   */
  getStatus(request: NextRequest): {
    limit: number;
    remaining: number;
    reset: number;
  } {
    const key = this.config.keyGenerator(request);
    const bucket = this.store.get(key);
    const now = Date.now();

    if (!bucket) {
      return {
        limit: this.config.max,
        remaining: this.config.max,
        reset: Math.ceil((now + this.config.windowMs) / 1000),
      };
    }

    // Calculate current tokens
    const elapsed = now - bucket.lastRefill;
    const refillRate = this.config.max / this.config.windowMs;
    const tokensToAdd = Math.floor(elapsed * refillRate);
    const currentTokens = Math.min(this.config.max, bucket.tokens + tokensToAdd);

    return {
      limit: this.config.max,
      remaining: Math.max(0, currentTokens),
      reset: Math.ceil((bucket.lastRefill + this.config.windowMs) / 1000),
    };
  }

  /**
   * Add rate limit headers to response
   */
  addHeaders(response: NextResponse, request: NextRequest): NextResponse {
    const status = this.getStatus(request);

    response.headers.set('X-RateLimit-Limit', String(status.limit));
    response.headers.set('X-RateLimit-Remaining', String(status.remaining));
    response.headers.set('X-RateLimit-Reset', String(status.reset));

    return response;
  }

  /**
   * Clean up expired entries
   */
  private startCleanup(): void {
    this.cleanupInterval = setInterval(() => {
      const now = Date.now();
      const expiryThreshold = now - this.config.windowMs * 2;

      for (const [key, bucket] of this.store.entries()) {
        if (bucket.lastRefill < expiryThreshold) {
          this.store.delete(key);
        }
      }
    }, 5 * 60 * 1000); // Run every 5 minutes
  }

  /**
   * Stop cleanup interval
   */
  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
  }

  /**
   * Reset rate limit for a specific key
   */
  reset(request: NextRequest): void {
    const key = this.config.keyGenerator(request);
    this.store.delete(key);
  }

  /**
   * Clear all rate limit data
   */
  clear(): void {
    this.store.clear();
  }
}

/**
 * Create a rate limiter instance
 */
export function createRateLimiter(config: RateLimitConfig): RateLimiter {
  return new RateLimiter(config);
}

/**
 * Pre-configured rate limiters for common use cases
 */

/**
 * Standard API rate limiter: 100 requests per minute
 */
export const apiRateLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 100,
});

/**
 * Strict rate limiter for authentication endpoints: 5 requests per minute
 */
export const authRateLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 5,
  handler: (_request: NextRequest) => {
    return NextResponse.json(
      {
        error: 'Too Many Requests',
        message: 'Too many authentication attempts. Please try again later.',
        retryAfter: 60,
      },
      {
        status: 429,
        headers: {
          'Retry-After': '60',
        },
      }
    );
  },
});

/**
 * Permissive rate limiter for static resources: 1000 requests per minute
 */
export const staticRateLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 1000,
});

/**
 * Helper function to apply rate limiting in API routes
 *
 * @example
 * ```typescript
 * export async function POST(request: NextRequest) {
 *   const rateLimitResponse = await checkRateLimit(request, authRateLimiter);
 *   if (rateLimitResponse) {
 *     return rateLimitResponse;
 *   }
 *
 *   // Handle request...
 * }
 * ```
 */
export async function checkRateLimit(
  request: NextRequest,
  limiter: RateLimiter = apiRateLimiter
): Promise<NextResponse | null> {
  return limiter.check(request);
}
