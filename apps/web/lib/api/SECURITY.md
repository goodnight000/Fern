# Security Infrastructure

This directory contains security utilities and middleware for the Fern application. These modules implement defense-in-depth security measures including rate limiting, input validation, security headers, and CSRF protection.

## Overview

The security infrastructure addresses the following key areas:

1. **Rate Limiting** - Protection against brute force and DDoS attacks
2. **Security Headers** - Browser-level security controls
3. **Request Validation** - Body size limits, content-type validation, method validation
4. **CSRF Protection** - Origin validation for state-changing operations
5. **Input Sanitization** - XSS and injection prevention
6. **SSRF Prevention** - URL validation and allowlisting

## Modules

### Rate Limiting (`rate-limit.ts`)

Implements token bucket rate limiting with in-memory storage. Suitable for single-instance deployments; can be upgraded to Redis for distributed systems.

#### Pre-configured Rate Limiters

```typescript
import { apiRateLimiter, authRateLimiter, staticRateLimiter } from '@/lib/api/rate-limit';

// Standard API endpoints: 100 requests/minute
apiRateLimiter.check(request);

// Authentication endpoints: 5 requests/minute
authRateLimiter.check(request);

// Static resources: 1000 requests/minute
staticRateLimiter.check(request);
```

#### Custom Rate Limiter

```typescript
import { createRateLimiter } from '@/lib/api/rate-limit';

const customLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 50, // 50 requests per window
  keyGenerator: (request) => {
    // Custom identifier (e.g., user ID from auth token)
    return request.headers.get('x-user-id') || 'anonymous';
  },
  skip: (request) => {
    // Skip rate limiting for certain requests
    return request.headers.get('x-bypass-rate-limit') === 'true';
  },
});
```

#### Usage in API Routes

```typescript
import { checkRateLimit, authRateLimiter } from '@/lib/api';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  // Check rate limit
  const rateLimitResponse = await checkRateLimit(request, authRateLimiter);
  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  // Process request...
  return NextResponse.json({ success: true });
}
```

#### Rate Limiter Features

- **Token Bucket Algorithm**: Smooth rate limiting with burst tolerance
- **Automatic Cleanup**: Expired entries removed every 5 minutes
- **Rate Limit Headers**: Includes `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
- **Retry-After Header**: Tells clients when to retry
- **IP + User Agent Tracking**: Prevents simple IP rotation attacks

### Security Utilities (`security.ts`)

Comprehensive security validation utilities for API routes.

#### Body Size Validation

```typescript
import { validateBodySize, BODY_SIZE_LIMITS } from '@/lib/api/security';

export async function POST(request: NextRequest) {
  // Validate body size
  const sizeError = await validateBodySize(request, BODY_SIZE_LIMITS.JSON);
  if (sizeError) return sizeError;

  const body = await request.json();
  // Process request...
}
```

**Available Limits:**
- `BODY_SIZE_LIMITS.DEFAULT` - 1MB (general API requests)
- `BODY_SIZE_LIMITS.JSON` - 100KB (JSON payloads)
- `BODY_SIZE_LIMITS.AUTH` - 10KB (authentication requests)
- `BODY_SIZE_LIMITS.UPLOAD` - 10MB (file uploads)

#### Content-Type Validation

```typescript
import { validateContentType } from '@/lib/api/security';

export async function POST(request: NextRequest) {
  // Require JSON content type
  const contentError = validateContentType(request, ['application/json']);
  if (contentError) return contentError;

  const body = await request.json();
  // Process request...
}
```

#### Method Validation

```typescript
import { validateMethod } from '@/lib/api/security';

export async function handler(request: NextRequest) {
  // Only allow POST and PUT
  const methodError = validateMethod(request, ['POST', 'PUT']);
  if (methodError) return methodError;

  // Process request...
}
```

#### CSRF Protection with Origin Validation

```typescript
import { validateOrigin } from '@/lib/api/security';

export async function POST(request: NextRequest) {
  // Validate origin for CSRF protection
  const originError = validateOrigin(request);
  if (originError) return originError;

  // Process request...
}
```

**How it works:**
- Validates `Origin` or `Referer` headers match the request host
- Only applies to state-changing methods (POST, PUT, DELETE, PATCH)
- Prevents CSRF attacks by ensuring requests originate from same domain

#### Comprehensive API Security

Use `validateApiSecurity` for all-in-one validation:

```typescript
import { validateApiSecurity, BODY_SIZE_LIMITS } from '@/lib/api/security';

export async function POST(request: NextRequest) {
  const securityCheck = await validateApiSecurity(request, {
    maxBodySize: BODY_SIZE_LIMITS.JSON,
    allowedContentTypes: ['application/json'],
    allowedMethods: ['POST'],
    validateOrigin: true, // Enable CSRF protection
  });

  if (securityCheck) return securityCheck;

  // Request passed all security checks
  const body = await request.json();
  // Process request...
}
```

#### URL Validation and SSRF Prevention

```typescript
import { validateUrl } from '@/lib/api/security';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { webhookUrl } = body;

  // Validate URL and prevent SSRF
  const validatedUrl = validateUrl(webhookUrl, ['https:']);

  if (!validatedUrl) {
    return NextResponse.json(
      { error: 'Invalid or unsafe URL' },
      { status: 400 }
    );
  }

  // Safe to make request to validatedUrl
  const response = await fetch(validatedUrl);
  // ...
}
```

**SSRF Protection includes:**
- Protocol allowlisting (default: https, http)
- Blocks localhost and loopback addresses
- Blocks private IP ranges (10.x.x.x, 192.168.x.x, 172.16-31.x.x)
- Blocks cloud metadata endpoints (AWS, GCP, Azure)

#### Input Sanitization

```typescript
import { sanitizeString } from '@/lib/api/security';

export async function POST(request: NextRequest) {
  const body = await request.json();

  // Sanitize user input
  const sanitizedName = sanitizeString(body.name);
  const sanitizedBio = sanitizeString(body.bio);

  // Use sanitized values...
}
```

**Note:** For comprehensive XSS prevention in HTML contexts, consider using a library like DOMPurify.

#### Security Headers

Security headers are automatically applied via `next.config.js`, but you can also apply them to individual responses:

```typescript
import { applySecurityHeaders, buildCSP } from '@/lib/api/security';

export async function GET(request: NextRequest) {
  const response = NextResponse.json({ data: 'example' });

  // Apply security headers
  applySecurityHeaders(response, true); // true = include CSP

  return response;
}
```

**Standard Security Headers:**
- `X-Frame-Options: DENY` - Prevents clickjacking
- `X-Content-Type-Options: nosniff` - Prevents MIME sniffing
- `X-XSS-Protection: 1; mode=block` - Legacy XSS protection
- `Referrer-Policy: strict-origin-when-cross-origin` - Controls referrer information
- `Permissions-Policy` - Disables unused browser features

**Content Security Policy (CSP):**
```typescript
import { CONTENT_SECURITY_POLICY, buildCSP } from '@/lib/api/security';

// Customize CSP for specific routes
const customCSP = {
  ...CONTENT_SECURITY_POLICY,
  'script-src': ["'self'", "'nonce-{random}'"],
  'connect-src': ["'self'", 'https://api.example.com'],
};

response.headers.set('Content-Security-Policy', buildCSP(customCSP));
```

## Middleware Integration

The security infrastructure is integrated into Next.js middleware (`middleware.ts`):

```typescript
import { apiRateLimiter, authRateLimiter } from '@/lib/api/rate-limit';

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Apply rate limiting to API routes
  if (pathname.startsWith('/api/')) {
    const limiter = pathname.includes('/auth') ? authRateLimiter : apiRateLimiter;

    const rateLimitResponse = await limiter.check(request);
    if (rateLimitResponse) {
      return rateLimitResponse;
    }
  }

  // Continue with auth and other middleware...
}
```

## Next.js Configuration

Security headers and body size limits are configured in `next.config.js`:

```javascript
module.exports = {
  // Security headers applied to all routes
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          // ... more headers
        ],
      },
      {
        source: '/api/:path*',
        headers: [
          { key: 'Cache-Control', value: 'no-store, max-age=0' },
        ],
      },
    ];
  },

  // Body size limits for server actions
  experimental: {
    serverActions: {
      bodySizeLimit: '1mb',
    },
  },
};
```

## Best Practices

### 1. Always Validate Input

```typescript
// ❌ Bad: No validation
export async function POST(request: NextRequest) {
  const body = await request.json();
  // Use body directly
}

// ✅ Good: Comprehensive validation
export async function POST(request: NextRequest) {
  const securityCheck = await validateApiSecurity(request, {
    maxBodySize: BODY_SIZE_LIMITS.JSON,
    allowedContentTypes: ['application/json'],
    allowedMethods: ['POST'],
    validateOrigin: true,
  });

  if (securityCheck) return securityCheck;

  const body = await request.json();
  // Validate schema with Zod or similar
  // Sanitize strings
  // Use validated data
}
```

### 2. Apply Rate Limiting to Sensitive Endpoints

```typescript
// ✅ Protect authentication endpoints
export async function POST(request: NextRequest) {
  const rateLimitResponse = await checkRateLimit(request, authRateLimiter);
  if (rateLimitResponse) return rateLimitResponse;

  // Handle login/signup...
}
```

### 3. Validate External URLs

```typescript
// ❌ Bad: SSRF vulnerability
export async function POST(request: NextRequest) {
  const { url } = await request.json();
  const response = await fetch(url); // Dangerous!
}

// ✅ Good: Validate and allowlist
export async function POST(request: NextRequest) {
  const { url } = await request.json();

  const validatedUrl = validateUrl(url, ['https:']);
  if (!validatedUrl) {
    return NextResponse.json({ error: 'Invalid URL' }, { status: 400 });
  }

  // Or use allowlist
  const allowedDomains = ['api.example.com', 'webhooks.example.com'];
  const urlObj = new URL(validatedUrl);
  if (!allowedDomains.includes(urlObj.hostname)) {
    return NextResponse.json({ error: 'Domain not allowed' }, { status: 403 });
  }

  const response = await fetch(validatedUrl);
}
```

### 4. Use HTTPS-Only in Production

Uncomment HSTS header in production:

```typescript
export const SECURITY_HEADERS = {
  // Uncomment for production
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
  // ... other headers
};
```

### 5. Implement Defense in Depth

Layer multiple security controls:

```typescript
export async function POST(request: NextRequest) {
  // 1. Rate limiting
  const rateLimitResponse = await checkRateLimit(request);
  if (rateLimitResponse) return rateLimitResponse;

  // 2. Comprehensive security validation
  const securityCheck = await validateApiSecurity(request, {
    maxBodySize: BODY_SIZE_LIMITS.JSON,
    allowedContentTypes: ['application/json'],
    validateOrigin: true,
  });
  if (securityCheck) return securityCheck;

  // 3. Authentication
  const user = await getCurrentUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // 4. Schema validation
  const body = await request.json();
  const validationResult = schema.safeParse(body);
  if (!validationResult.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }

  // 5. Authorization
  if (!user.hasPermission('create_resource')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // 6. Business logic with parameterized queries
  // ...
}
```

## Upgrading to Redis-Based Rate Limiting

For production deployments with multiple server instances, upgrade to Redis:

```typescript
import { Redis } from 'ioredis';
import { createRateLimiter } from '@/lib/api/rate-limit';

const redis = new Redis(process.env.REDIS_URL);

const distributedRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 100,
  // Implement Redis-based storage
  // This would require extending the RateLimiter class
  // to support pluggable storage backends
});
```

## Security Headers Reference

### X-Frame-Options
Prevents clickjacking by controlling whether the page can be embedded in an iframe.
- `DENY` - Cannot be embedded anywhere
- `SAMEORIGIN` - Can only be embedded on same origin

### X-Content-Type-Options
Prevents MIME sniffing, forcing browsers to respect the declared Content-Type.
- `nosniff` - Browser must respect the Content-Type header

### Referrer-Policy
Controls how much referrer information is sent with requests.
- `strict-origin-when-cross-origin` - Send full URL for same-origin, only origin for cross-origin HTTPS, nothing for HTTP

### Permissions-Policy
Disables browser features that aren't needed, reducing attack surface.
- `camera=()` - Disable camera access
- `microphone=()` - Disable microphone access
- `geolocation=()` - Disable geolocation
- `interest-cohort=()` - Disable FLoC tracking

### Content-Security-Policy (CSP)
Controls what resources can be loaded and executed.
- `default-src 'self'` - Only load resources from same origin
- `script-src` - Controls JavaScript sources
- `style-src` - Controls CSS sources
- `img-src` - Controls image sources
- `connect-src` - Controls fetch/XHR/WebSocket destinations

## Testing Security Controls

### Rate Limiting

```bash
# Test rate limiting
for i in {1..110}; do
  curl -i http://localhost:3000/api/test
done

# Should see 429 after 100 requests
```

### Body Size Limits

```bash
# Test body size validation
curl -X POST http://localhost:3000/api/test \
  -H "Content-Type: application/json" \
  -d "$(python3 -c 'print("a" * 1000000)')"

# Should return 413 Payload Too Large
```

### Security Headers

```bash
# Check security headers
curl -I http://localhost:3000

# Should include:
# X-Frame-Options: DENY
# X-Content-Type-Options: nosniff
# etc.
```

### CSRF Protection

```bash
# Valid request with correct origin
curl -X POST http://localhost:3000/api/test \
  -H "Origin: http://localhost:3000" \
  -H "Content-Type: application/json" \
  -d '{"test": "data"}'

# Invalid request with wrong origin
curl -X POST http://localhost:3000/api/test \
  -H "Origin: http://evil.com" \
  -H "Content-Type: application/json" \
  -d '{"test": "data"}'

# Should return 403 Forbidden
```

## Monitoring and Logging

Consider adding security event logging:

```typescript
import { checkRateLimit } from '@/lib/api';

export async function POST(request: NextRequest) {
  const rateLimitResponse = await checkRateLimit(request);

  if (rateLimitResponse) {
    // Log rate limit violations
    console.warn('Rate limit exceeded', {
      ip: request.headers.get('x-forwarded-for'),
      path: request.nextUrl.pathname,
      timestamp: new Date().toISOString(),
    });

    return rateLimitResponse;
  }

  // Continue...
}
```

## Additional Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP API Security Top 10](https://owasp.org/www-project-api-security/)
- [Content Security Policy Reference](https://content-security-policy.com/)
- [Security Headers Best Practices](https://securityheaders.com/)
- [Next.js Security Documentation](https://nextjs.org/docs/app/building-your-application/configuring/security-headers)
