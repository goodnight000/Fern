# Security Quick Start Guide

Get started with secure API development in 5 minutes.

## TL;DR - Copy & Paste Templates

### Template 1: Authenticated GET Endpoint (Read-Only)

```typescript
import { checkRateLimit, apiRateLimiter } from '@/lib/api';
import { getCurrentUser } from '@/lib/api/auth';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const rateLimitResponse = await checkRateLimit(request, apiRateLimiter);
  if (rateLimitResponse) return rateLimitResponse;

  const user = await getCurrentUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Your business logic here
  const data = []; // Fetch data

  return NextResponse.json({ data });
}
```

### Template 2: Authenticated POST/PUT/DELETE Endpoint (State-Changing)

```typescript
import {
  checkRateLimit,
  apiRateLimiter,
  validateApiSecurity,
  BODY_SIZE_LIMITS,
} from '@/lib/api';
import { getCurrentUser } from '@/lib/api/auth';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const schema = z.object({
  // Define your schema here
  title: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
});

export async function POST(request: NextRequest) {
  const rateLimitResponse = await checkRateLimit(request, apiRateLimiter);
  if (rateLimitResponse) return rateLimitResponse;

  const securityCheck = await validateApiSecurity(request, {
    maxBodySize: BODY_SIZE_LIMITS.JSON,
    allowedContentTypes: ['application/json'],
    allowedMethods: ['POST'],
    validateOrigin: true,
  });
  if (securityCheck) return securityCheck;

  const user = await getCurrentUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const result = schema.safeParse(body);
  if (!result.success) {
    return NextResponse.json(
      { error: 'Validation Error', details: result.error },
      { status: 400 }
    );
  }

  // Your business logic here
  const data = result.data;

  return NextResponse.json({ success: true, data });
}
```

### Template 3: Authentication Endpoint

```typescript
import {
  checkRateLimit,
  authRateLimiter,
  validateApiSecurity,
  BODY_SIZE_LIMITS,
} from '@/lib/api';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export async function POST(request: NextRequest) {
  const rateLimitResponse = await checkRateLimit(request, authRateLimiter);
  if (rateLimitResponse) return rateLimitResponse;

  const securityCheck = await validateApiSecurity(request, {
    maxBodySize: BODY_SIZE_LIMITS.AUTH,
    allowedContentTypes: ['application/json'],
    allowedMethods: ['POST'],
    validateOrigin: true,
  });
  if (securityCheck) return securityCheck;

  const body = await request.json();
  const result = loginSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json(
      { error: 'Invalid credentials' },
      { status: 401 }
    );
  }

  // Authenticate user
  const user = await authenticateUser(result.data.email, result.data.password);
  if (!user) {
    return NextResponse.json(
      { error: 'Invalid credentials' },
      { status: 401 }
    );
  }

  // Set secure cookie
  const response = NextResponse.json({ success: true });
  response.cookies.set('session', 'token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7,
  });

  return response;
}
```

## Available Security Tools

### Rate Limiters

```typescript
import {
  apiRateLimiter,      // 100 req/min
  authRateLimiter,     // 5 req/min
  staticRateLimiter,   // 1000 req/min
} from '@/lib/api';
```

### Body Size Limits

```typescript
import { BODY_SIZE_LIMITS } from '@/lib/api';

BODY_SIZE_LIMITS.JSON     // 100KB - Most API requests
BODY_SIZE_LIMITS.AUTH     // 10KB - Auth endpoints
BODY_SIZE_LIMITS.DEFAULT  // 1MB - General purpose
BODY_SIZE_LIMITS.UPLOAD   // 10MB - File uploads
```

### Validation Functions

```typescript
import {
  validateApiSecurity,  // All-in-one validation
  validateUrl,          // URL + SSRF prevention
  sanitizeString,       // Basic XSS prevention
} from '@/lib/api';
```

## Decision Tree: Which Template to Use?

```
┌─────────────────────────────┐
│  What are you building?     │
└──────────┬──────────────────┘
           │
           ├─ Public read endpoint (no auth)
           │  └─> Use minimal rate limiting only
           │
           ├─ Authenticated GET endpoint
           │  └─> Use Template 1
           │
           ├─ Authenticated POST/PUT/DELETE
           │  └─> Use Template 2
           │
           ├─ Login/Signup endpoint
           │  └─> Use Template 3
           │
           └─ File upload endpoint
              └─> See examples/secure-api-route.example.ts
```

## Common Scenarios

### Scenario 1: Adding Security to Existing GET Endpoint

**Before:**
```typescript
export async function GET(request: NextRequest) {
  const user = await getCurrentUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json({ data: [] });
}
```

**After:**
```typescript
export async function GET(request: NextRequest) {
  // Add this line
  const rateLimitResponse = await checkRateLimit(request, apiRateLimiter);
  if (rateLimitResponse) return rateLimitResponse;

  const user = await getCurrentUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json({ data: [] });
}
```

### Scenario 2: Adding Security to Existing POST Endpoint

**Before:**
```typescript
export async function POST(request: NextRequest) {
  const user = await getCurrentUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  // Process body...
  return NextResponse.json({ success: true });
}
```

**After:**
```typescript
export async function POST(request: NextRequest) {
  // Add rate limiting
  const rateLimitResponse = await checkRateLimit(request, apiRateLimiter);
  if (rateLimitResponse) return rateLimitResponse;

  // Add security validation
  const securityCheck = await validateApiSecurity(request, {
    maxBodySize: BODY_SIZE_LIMITS.JSON,
    allowedContentTypes: ['application/json'],
    allowedMethods: ['POST'],
    validateOrigin: true, // CSRF protection
  });
  if (securityCheck) return securityCheck;

  const user = await getCurrentUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();

  // Add schema validation
  const result = schema.safeParse(body);
  if (!result.success) {
    return NextResponse.json(
      { error: 'Validation Error', details: result.error },
      { status: 400 }
    );
  }

  // Process validated body...
  return NextResponse.json({ success: true });
}
```

## Import Cheat Sheet

### For GET endpoints (read-only):
```typescript
import { checkRateLimit, apiRateLimiter } from '@/lib/api';
import { getCurrentUser } from '@/lib/api/auth';
```

### For POST/PUT/DELETE endpoints:
```typescript
import {
  checkRateLimit,
  apiRateLimiter,
  validateApiSecurity,
  BODY_SIZE_LIMITS,
} from '@/lib/api';
import { getCurrentUser } from '@/lib/api/auth';
import { z } from 'zod';
```

### For authentication endpoints:
```typescript
import {
  checkRateLimit,
  authRateLimiter,
  validateApiSecurity,
  BODY_SIZE_LIMITS,
} from '@/lib/api';
import { z } from 'zod';
```

### For external URL handling:
```typescript
import { validateUrl } from '@/lib/api';
```

### For string sanitization:
```typescript
import { sanitizeString } from '@/lib/api';
```

## 5-Minute Security Audit

Use this checklist to quickly audit an API endpoint:

```typescript
// 1. Does it have rate limiting?
const rateLimitResponse = await checkRateLimit(request, apiRateLimiter);
if (rateLimitResponse) return rateLimitResponse;

// 2. For POST/PUT/DELETE: Does it validate body size and origin?
const securityCheck = await validateApiSecurity(request, {
  maxBodySize: BODY_SIZE_LIMITS.JSON,
  allowedContentTypes: ['application/json'],
  allowedMethods: ['POST'],
  validateOrigin: true,
});
if (securityCheck) return securityCheck;

// 3. Does it check authentication?
const user = await getCurrentUser(request);
if (!user) {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}

// 4. Does it validate input with a schema?
const result = schema.safeParse(body);
if (!result.success) {
  return NextResponse.json(
    { error: 'Validation Error', details: result.error },
    { status: 400 }
  );
}

// 5. Does it check authorization?
if (!userHasPermission(user, 'action')) {
  return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
}
```

If all 5 checks pass, your endpoint has good security coverage!

## Testing Your Endpoint

### Test Rate Limiting

```bash
# Run 110 requests (should get 429 on last 10)
for i in {1..110}; do
  curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/api/your-endpoint
done
```

### Test Body Size Limit

```bash
# Send large payload (should get 413)
curl -X POST http://localhost:3000/api/your-endpoint \
  -H "Content-Type: application/json" \
  -d "$(python3 -c 'print("{\"data\":\"" + "a"*200000 + "\"}")')"
```

### Test CSRF Protection

```bash
# Send request with wrong origin (should get 403)
curl -X POST http://localhost:3000/api/your-endpoint \
  -H "Origin: http://evil.com" \
  -H "Content-Type: application/json" \
  -d '{"test": "data"}'
```

## Common Mistakes

### ❌ Mistake 1: Skipping rate limiting

```typescript
// Bad - no rate limiting
export async function POST(request: NextRequest) {
  const user = await getCurrentUser(request);
  // ...
}
```

**Fix:** Add rate limiting as first check
```typescript
const rateLimitResponse = await checkRateLimit(request, apiRateLimiter);
if (rateLimitResponse) return rateLimitResponse;
```

### ❌ Mistake 2: No CSRF protection on POST/PUT/DELETE

```typescript
// Bad - no origin validation
export async function POST(request: NextRequest) {
  const body = await request.json();
  // ...
}
```

**Fix:** Use `validateApiSecurity` with `validateOrigin: true`

### ❌ Mistake 3: Trusting user input

```typescript
// Bad - no validation
const { url } = await request.json();
await fetch(url); // SSRF vulnerability!
```

**Fix:** Validate URLs
```typescript
const validatedUrl = validateUrl(url, ['https:']);
if (!validatedUrl) {
  return NextResponse.json({ error: 'Invalid URL' }, { status: 400 });
}
await fetch(validatedUrl);
```

## Next Steps

1. Pick the appropriate template for your endpoint
2. Copy and customize it for your needs
3. Add your Zod schema for input validation
4. Test with the testing commands above
5. Review the [Security Checklist](./SECURITY_CHECKLIST.md) for production

## Need More Help?

- 📚 [Full Documentation](./SECURITY.md)
- ✅ [Security Checklist](./SECURITY_CHECKLIST.md)
- 💻 [Complete Examples](./examples/secure-api-route.example.ts)
- 🔐 [Overview](../../SECURITY_INFRASTRUCTURE.md)
