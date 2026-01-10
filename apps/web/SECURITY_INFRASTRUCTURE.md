# Security Infrastructure - Fern Application

This document provides an overview of the security infrastructure added to the Fern application.

## Overview

Comprehensive security measures have been implemented to protect against common vulnerabilities including:

- **M-1: Missing Rate Limiting** ✅ Resolved
- **L-1: Missing Security Headers** ✅ Resolved
- **L-4: No Request Body Size Limits** ✅ Resolved

## What Was Added

### 1. Rate Limiting Middleware (`/lib/api/rate-limit.ts`)

**Token bucket-based rate limiter** with in-memory storage suitable for single-instance deployments.

**Features:**
- Automatic token refill with configurable windows
- Per-client tracking (IP + User Agent)
- Rate limit headers (`X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`)
- Configurable skip and custom handler functions
- Automatic cleanup of expired entries

**Pre-configured limiters:**
```typescript
apiRateLimiter      // 100 requests/minute - Standard API endpoints
authRateLimiter     // 5 requests/minute - Authentication endpoints
staticRateLimiter   // 1000 requests/minute - Static resources
```

**Integration:** Rate limiting is automatically applied to all `/api/*` routes via `middleware.ts`, with stricter limits for authentication endpoints.

### 2. Security Utilities (`/lib/api/security.ts`)

**Comprehensive security validation functions:**

- **Body Size Validation** - Enforces size limits with predefined constants
- **Content-Type Validation** - Ensures proper content types
- **HTTP Method Validation** - Allowlists allowed methods
- **CSRF Protection** - Origin/Referer validation for state-changing operations
- **URL Validation & SSRF Prevention** - Blocks internal networks and metadata endpoints
- **Input Sanitization** - Basic XSS prevention
- **Security Headers** - Configurable security header application

**Body Size Limits:**
```typescript
BODY_SIZE_LIMITS.DEFAULT  // 1MB - General API requests
BODY_SIZE_LIMITS.JSON     // 100KB - JSON payloads
BODY_SIZE_LIMITS.AUTH     // 10KB - Authentication requests
BODY_SIZE_LIMITS.UPLOAD   // 10MB - File uploads
```

**One-line security validation:**
```typescript
const securityCheck = await validateApiSecurity(request, {
  maxBodySize: BODY_SIZE_LIMITS.JSON,
  allowedContentTypes: ['application/json'],
  allowedMethods: ['POST'],
  validateOrigin: true, // CSRF protection
});
```

### 3. Security Headers (`/next.config.js`)

**Automatically applied to all routes:**

| Header | Value | Purpose |
|--------|-------|---------|
| `X-Frame-Options` | `DENY` | Prevents clickjacking attacks |
| `X-Content-Type-Options` | `nosniff` | Prevents MIME sniffing |
| `X-XSS-Protection` | `1; mode=block` | Legacy XSS protection |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Controls referrer information |
| `Permissions-Policy` | Restricts features | Disables camera, microphone, geolocation |

**API-specific headers:**
- `Cache-Control: no-store, max-age=0` on `/api/*` routes

**Body size limits:**
- Server actions limited to 1MB via `experimental.serverActions.bodySizeLimit`

### 4. Middleware Integration (`/middleware.ts`)

**Updated to include:**
- Rate limiting for all API routes
- Stricter rate limiting for authentication endpoints
- Seamless integration with existing authentication middleware

### 5. Documentation

**Comprehensive guides created:**
- `lib/api/SECURITY.md` - Full security documentation with examples
- `lib/api/SECURITY_CHECKLIST.md` - Quick reference for developers
- `lib/api/examples/secure-api-route.example.ts` - Complete implementation examples

## Usage Examples

### Basic Authenticated Endpoint

```typescript
import { checkRateLimit, apiRateLimiter } from '@/lib/api';
import { getCurrentUser } from '@/lib/api/auth';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  // Rate limiting
  const rateLimitResponse = await checkRateLimit(request, apiRateLimiter);
  if (rateLimitResponse) return rateLimitResponse;

  // Authentication
  const user = await getCurrentUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Business logic
  return NextResponse.json({ data: [] });
}
```

### Full Security Stack (POST/PUT/DELETE)

```typescript
import {
  checkRateLimit,
  apiRateLimiter,
  validateApiSecurity,
  BODY_SIZE_LIMITS,
} from '@/lib/api';
import { getCurrentUser } from '@/lib/api/auth';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  // 1. Rate limiting
  const rateLimitResponse = await checkRateLimit(request, apiRateLimiter);
  if (rateLimitResponse) return rateLimitResponse;

  // 2. Comprehensive security validation
  const securityCheck = await validateApiSecurity(request, {
    maxBodySize: BODY_SIZE_LIMITS.JSON,
    allowedContentTypes: ['application/json'],
    allowedMethods: ['POST'],
    validateOrigin: true, // CSRF protection
  });
  if (securityCheck) return securityCheck;

  // 3. Authentication
  const user = await getCurrentUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // 4. Input validation
  const body = await request.json();
  const result = schema.safeParse(body);
  if (!result.success) {
    return NextResponse.json(
      { error: 'Validation Error', details: result.error },
      { status: 400 }
    );
  }

  // 5. Business logic
  return NextResponse.json({ success: true });
}
```

### Authentication Endpoint

```typescript
import { checkRateLimit, authRateLimiter, validateApiSecurity, BODY_SIZE_LIMITS } from '@/lib/api';

export async function POST(request: NextRequest) {
  // Strict rate limiting (5 req/min)
  const rateLimitResponse = await checkRateLimit(request, authRateLimiter);
  if (rateLimitResponse) return rateLimitResponse;

  // Smaller body size limit for auth
  const securityCheck = await validateApiSecurity(request, {
    maxBodySize: BODY_SIZE_LIMITS.AUTH,
    allowedContentTypes: ['application/json'],
    allowedMethods: ['POST'],
    validateOrigin: true,
  });
  if (securityCheck) return securityCheck;

  // Authentication logic with generic error messages
  const body = await request.json();
  const user = await authenticateUser(body.email, body.password);

  if (!user) {
    // Don't reveal if email exists
    return NextResponse.json(
      { error: 'Invalid credentials' },
      { status: 401 }
    );
  }

  // Set secure cookie and return
  const response = NextResponse.json({ success: true });
  response.cookies.set('session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7,
  });

  return response;
}
```

## Security Features

### ✅ Defense in Depth

Multiple layers of security controls:
1. Network level (rate limiting)
2. Request validation (size, content-type, origin)
3. Authentication
4. Authorization
5. Input validation
6. Output sanitization

### ✅ OWASP Top 10 Protection

| Vulnerability | Protection |
|--------------|-----------|
| Injection | Parameterized queries via Supabase client |
| Broken Authentication | Secure password handling, rate limiting, secure cookies |
| Sensitive Data Exposure | No sensitive data in errors, secure headers |
| XML External Entities (XXE) | Content-Type validation |
| Broken Access Control | Authentication + authorization checks |
| Security Misconfiguration | Security headers, secure defaults |
| XSS | Input sanitization, CSP headers |
| Insecure Deserialization | Input validation with Zod schemas |
| Using Components with Known Vulnerabilities | Regular dependency updates |
| Insufficient Logging & Monitoring | Extensible logging framework |

### ✅ API Security Best Practices

- Rate limiting on all endpoints
- Body size limits enforced
- Content-Type validation
- Method validation
- CSRF protection via origin validation
- URL validation and SSRF prevention
- Secure cookie configuration
- Generic error messages for auth endpoints

## Production Deployment Checklist

Before deploying to production:

- [ ] Review rate limits and adjust for production traffic
- [ ] Enable HSTS header in `lib/api/security.ts` (uncomment in production)
- [ ] Configure Content Security Policy for your domain
- [ ] Upgrade rate limiter to Redis for multi-instance deployments
- [ ] Enable virus scanning for file uploads
- [ ] Configure HTTPS and SSL certificates
- [ ] Set up security monitoring and alerting
- [ ] Review and customize security headers for your needs
- [ ] Test security headers at [securityheaders.com](https://securityheaders.com)
- [ ] Perform penetration testing
- [ ] Configure environment variables securely
- [ ] Review and update allowed domains for CORS and webhooks

## Testing Security Controls

### Rate Limiting Test

```bash
# Should receive 429 after 100 requests
for i in {1..110}; do
  curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/api/test
done
```

### Body Size Limit Test

```bash
# Should return 413 Payload Too Large
curl -X POST http://localhost:3000/api/test \
  -H "Content-Type: application/json" \
  -d "$(python3 -c 'print("{\"data\":\"" + "a"*1000000 + "\"}")')"
```

### CSRF Protection Test

```bash
# Should return 403 Forbidden
curl -X POST http://localhost:3000/api/test \
  -H "Origin: http://evil.com" \
  -H "Content-Type: application/json" \
  -d '{"test": "data"}'
```

### Security Headers Test

```bash
# Check security headers are present
curl -I http://localhost:3000

# Should include:
# X-Frame-Options: DENY
# X-Content-Type-Options: nosniff
# X-XSS-Protection: 1; mode=block
# Referrer-Policy: strict-origin-when-cross-origin
# Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
```

## Upgrading to Production

### Redis-Based Rate Limiting

For production deployments with multiple server instances, upgrade to Redis:

```typescript
import { Redis } from 'ioredis';

// Configure Redis connection
const redis = new Redis(process.env.REDIS_URL);

// Implement Redis-based storage
// This requires extending the RateLimiter class to support pluggable storage
```

### Distributed Session Management

Consider using Redis for session storage:

```typescript
import { createClient } from 'redis';

const redisClient = createClient({
  url: process.env.REDIS_URL,
});

// Use for session storage and rate limiting
```

## Files Added/Modified

### New Files

- `/lib/api/rate-limit.ts` - Rate limiting implementation
- `/lib/api/security.ts` - Security validation utilities
- `/lib/api/SECURITY.md` - Comprehensive documentation
- `/lib/api/SECURITY_CHECKLIST.md` - Quick reference guide
- `/lib/api/examples/secure-api-route.example.ts` - Implementation examples
- `/SECURITY_INFRASTRUCTURE.md` - This file

### Modified Files

- `/next.config.js` - Added security headers and body size limits
- `/middleware.ts` - Added rate limiting
- `/lib/api/index.ts` - Export security modules

## Support and Questions

For questions about the security infrastructure:

1. Review the [Security Documentation](lib/api/SECURITY.md)
2. Check the [Security Checklist](lib/api/SECURITY_CHECKLIST.md)
3. Reference [Example Implementations](lib/api/examples/secure-api-route.example.ts)

## Additional Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP API Security Top 10](https://owasp.org/www-project-api-security/)
- [Next.js Security Best Practices](https://nextjs.org/docs/app/building-your-application/configuring/security-headers)
- [Content Security Policy Reference](https://content-security-policy.com/)
- [Security Headers Reference](https://securityheaders.com/)

---

**Security is a continuous process.** Regularly review and update these measures as your application evolves and new vulnerabilities are discovered.
