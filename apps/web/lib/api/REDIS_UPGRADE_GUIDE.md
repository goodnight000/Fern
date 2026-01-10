# Redis Rate Limiting Upgrade Guide

This guide shows how to upgrade from in-memory rate limiting to Redis-based rate limiting when scaling to multiple server instances.

## When to Upgrade

**Stay with in-memory rate limiting if:**
- Running a single server instance
- Serverless deployment with ephemeral instances
- Low to moderate traffic (<1000 req/min)
- Development/staging environment

**Upgrade to Redis if:**
- Running multiple server instances (horizontal scaling)
- Need consistent rate limiting across instances
- High traffic requiring distributed state
- Production environment with strict rate limits

## Implementation Options

### Option 1: Upstash Redis (Recommended for Serverless)

Upstash provides serverless Redis with HTTP-based access, perfect for Next.js deployments.

#### 1. Install Dependencies

```bash
npm install @upstash/redis
```

#### 2. Set Environment Variables

```bash
# .env.local
UPSTASH_REDIS_REST_URL=https://your-redis.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-token
```

#### 3. Create Redis Rate Limiter

Create `/lib/api/rate-limit-redis.ts`:

```typescript
import { Redis } from '@upstash/redis';
import { NextRequest, NextResponse } from 'next/server';
import type { RateLimitConfig } from './rate-limit';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

export class RedisRateLimiter {
  private config: Required<RateLimitConfig>;

  constructor(config: RateLimitConfig) {
    this.config = {
      windowMs: config.windowMs,
      max: config.max,
      keyGenerator: config.keyGenerator || this.defaultKeyGenerator,
      skip: config.skip || (() => false),
      handler: config.handler || this.defaultHandler,
    };
  }

  private defaultKeyGenerator(request: NextRequest): string {
    const forwarded = request.headers.get('x-forwarded-for');
    const ip = forwarded?.split(',')[0]?.trim() || 'unknown';
    const userAgent = request.headers.get('user-agent') || 'unknown';
    return `ratelimit:${ip}:${userAgent.substring(0, 50)}`;
  }

  private defaultHandler(request: NextRequest): NextResponse {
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
        },
      }
    );
  }

  async check(request: NextRequest): Promise<NextResponse | null> {
    if (this.config.skip(request)) {
      return null;
    }

    const key = this.config.keyGenerator(request);
    const now = Date.now();

    // Use Redis INCR with PEXPIRE for atomic rate limiting
    const count = await redis.incr(key);

    if (count === 1) {
      // First request, set expiration
      await redis.pexpire(key, this.config.windowMs);
    }

    if (count > this.config.max) {
      return this.config.handler(request);
    }

    return null;
  }

  async getStatus(request: NextRequest): Promise<{
    limit: number;
    remaining: number;
    reset: number;
  }> {
    const key = this.config.keyGenerator(request);
    const count = (await redis.get<number>(key)) || 0;
    const ttl = (await redis.pttl(key)) || this.config.windowMs;

    return {
      limit: this.config.max,
      remaining: Math.max(0, this.config.max - count),
      reset: Math.ceil((Date.now() + ttl) / 1000),
    };
  }

  async reset(request: NextRequest): Promise<void> {
    const key = this.config.keyGenerator(request);
    await redis.del(key);
  }
}

export function createRedisRateLimiter(config: RateLimitConfig) {
  return new RedisRateLimiter(config);
}

// Pre-configured limiters
export const redisApiRateLimiter = createRedisRateLimiter({
  windowMs: 60 * 1000,
  max: 100,
});

export const redisAuthRateLimiter = createRedisRateLimiter({
  windowMs: 60 * 1000,
  max: 5,
});
```

#### 4. Update Middleware

Update `/middleware.ts`:

```typescript
import { redisApiRateLimiter, redisAuthRateLimiter } from '@/lib/api/rate-limit-redis';

export async function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith('/api/')) {
    const limiter = request.nextUrl.pathname.includes('/auth')
      ? redisAuthRateLimiter
      : redisApiRateLimiter;

    const rateLimitResponse = await limiter.check(request);
    if (rateLimitResponse) {
      return rateLimitResponse;
    }
  }

  // ... rest of middleware
}
```

## Migration Strategy

### Gradual Migration

1. **Phase 1: Add Redis alongside in-memory**
   - Install Redis rate limiter
   - Test in development
   - Monitor Redis connection

2. **Phase 2: Canary deployment**
   - Use Redis for auth endpoints only
   - Keep in-memory for other endpoints
   - Monitor performance and error rates

3. **Phase 3: Full rollout**
   - Switch all endpoints to Redis
   - Remove in-memory rate limiter
   - Clean up old code

### Feature Flag Approach

```typescript
// /lib/api/rate-limit-hybrid.ts
import { RateLimiter } from './rate-limit';
import { RedisRateLimiter } from './rate-limit-redis';
import type { RateLimitConfig } from './rate-limit';

const USE_REDIS = process.env.RATE_LIMIT_REDIS === 'true';

export function createHybridRateLimiter(config: RateLimitConfig) {
  if (USE_REDIS && process.env.UPSTASH_REDIS_REST_URL) {
    return new RedisRateLimiter(config);
  }
  return new RateLimiter(config);
}

// Use in middleware
export const hybridApiRateLimiter = createHybridRateLimiter({
  windowMs: 60 * 1000,
  max: 100,
});
```

## Performance Comparison

| Feature | In-Memory | Redis (Upstash) | Redis (Self-Hosted) |
|---------|-----------|----------------|-------------------|
| Latency | <1ms | 5-20ms | 1-5ms |
| Single instance | ✅ | ✅ | ✅ |
| Multi-instance | ❌ | ✅ | ✅ |
| Serverless | ✅ | ✅ | ❌ |
| Cost | Free | ~$10/mo | Variable |
| Setup | None | Minimal | Moderate |

## Monitoring

### Add Redis health checks

```typescript
// /app/api/health/redis/route.ts
import { redis } from '@/lib/redis';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    await redis.ping();

    return NextResponse.json({
      status: 'healthy',
      redis: 'connected',
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: 'unhealthy',
        redis: 'disconnected',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 503 }
    );
  }
}
```

### Monitor rate limit metrics

```typescript
// Track rate limit hits
secureLogger.info('Rate limit status', {
  limit: status.limit,
  remaining: status.remaining,
  reset: status.reset,
  blocked: status.remaining === 0,
});
```

## Rollback Plan

If Redis fails, gracefully fallback to in-memory:

```typescript
export class HybridRateLimiter {
  private redisLimiter: RedisRateLimiter;
  private memoryLimiter: RateLimiter;
  private useRedis = true;

  async check(request: NextRequest): Promise<NextResponse | null> {
    if (this.useRedis) {
      try {
        return await this.redisLimiter.check(request);
      } catch (error) {
        console.error('Redis rate limiter failed, falling back to memory:', error);
        this.useRedis = false;
        // Fallback to memory
      }
    }

    return this.memoryLimiter.check(request);
  }
}
```

## Best Practices

1. **Always set TTL** to prevent memory leaks in Redis
2. **Use atomic operations** (INCR) for rate limiting
3. **Handle Redis failures gracefully** (fail open vs fail closed)
4. **Monitor Redis latency** and set appropriate timeouts
5. **Implement circuit breaker** pattern for Redis failures
6. **Set up Redis monitoring** (CloudWatch, Datadog, etc.)
7. **Test failover scenarios** before production deployment

## Summary

The current in-memory rate limiting is production-ready for single-instance deployments. Upgrade to Redis when you need:

- ✅ Consistent rate limiting across multiple instances
- ✅ Horizontal scaling with load balancers
- ✅ Accurate global rate limits
- ✅ Persistent rate limit state

Stay with in-memory for:
- ✅ Single-instance deployments
- ✅ Serverless with ephemeral instances
- ✅ Development and testing
- ✅ Cost optimization
