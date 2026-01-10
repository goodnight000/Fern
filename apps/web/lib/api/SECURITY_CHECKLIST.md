# API Security Checklist

Use this checklist when creating or reviewing API routes to ensure comprehensive security.

## Quick Start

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

export async function POST(request: NextRequest) {
  // 1. Rate limiting
  const rateLimitResponse = await checkRateLimit(request, apiRateLimiter);
  if (rateLimitResponse) return rateLimitResponse;

  // 2. Security validation
  const securityCheck = await validateApiSecurity(request, {
    maxBodySize: BODY_SIZE_LIMITS.JSON,
    allowedContentTypes: ['application/json'],
    allowedMethods: ['POST'],
    validateOrigin: true,
  });
  if (securityCheck) return securityCheck;

  // 3. Authentication
  const user = await getCurrentUser(request);
  if (!user) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  // 4. Input validation
  const body = await request.json();
  const validationResult = schema.safeParse(body);
  if (!validationResult.success) {
    return NextResponse.json(
      { error: 'Validation Error', details: validationResult.error },
      { status: 400 }
    );
  }

  // 5. Business logic...
}
```

## Checklist by Endpoint Type

### ✅ Public GET Endpoints (Read-Only, No Auth)

```typescript
// Example: /api/health, /api/public/stats

☑️ Rate limiting (apiRateLimiter)
☐ Authentication (not required)
☐ Authorization (not required)
☐ CSRF protection (not required for GET)
☐ Input validation (minimal - query params only)
☑️ Output sanitization
```

**Minimal Implementation:**
```typescript
export async function GET(request: NextRequest) {
  const rateLimitResponse = await checkRateLimit(request, apiRateLimiter);
  if (rateLimitResponse) return rateLimitResponse;

  return NextResponse.json({ status: 'ok' });
}
```

---

### ✅ Authenticated GET Endpoints (Read-Only)

```typescript
// Example: /api/goals, /api/contacts

☑️ Rate limiting (apiRateLimiter)
☑️ Authentication (getCurrentUser)
☑️ Authorization (check user permissions)
☐ CSRF protection (not required for GET)
☑️ Input validation (query params)
☑️ Output sanitization
```

**Implementation:**
```typescript
export async function GET(request: NextRequest) {
  const rateLimitResponse = await checkRateLimit(request, apiRateLimiter);
  if (rateLimitResponse) return rateLimitResponse;

  const user = await getCurrentUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Fetch data for user...
  return NextResponse.json({ data: [] });
}
```

---

### ✅ Authenticated POST/PUT/DELETE Endpoints (State-Changing)

```typescript
// Example: /api/goals, /api/contacts, /api/tasks

☑️ Rate limiting (apiRateLimiter)
☑️ Body size validation
☑️ Content-Type validation
☑️ Method validation
☑️ CSRF protection (origin validation)
☑️ Authentication
☑️ Authorization
☑️ Input validation (Zod schema)
☑️ Input sanitization
☑️ Output sanitization
☑️ Parameterized queries
```

**Full Implementation:**
```typescript
export async function POST(request: NextRequest) {
  // Rate limiting
  const rateLimitResponse = await checkRateLimit(request, apiRateLimiter);
  if (rateLimitResponse) return rateLimitResponse;

  // Comprehensive security
  const securityCheck = await validateApiSecurity(request, {
    maxBodySize: BODY_SIZE_LIMITS.JSON,
    allowedContentTypes: ['application/json'],
    allowedMethods: ['POST'],
    validateOrigin: true,
  });
  if (securityCheck) return securityCheck;

  // Authentication
  const user = await getCurrentUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Input validation
  const body = await request.json();
  const result = schema.safeParse(body);
  if (!result.success) {
    return NextResponse.json(
      { error: 'Validation Error', details: result.error },
      { status: 400 }
    );
  }

  // Sanitize
  const sanitizedData = sanitizeStrings(result.data);

  // Authorization check
  if (!userHasPermission(user, 'create_resource')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // Business logic with parameterized queries...
  return NextResponse.json({ success: true });
}
```

---

### ✅ Authentication Endpoints

```typescript
// Example: /api/auth/login, /api/auth/signup

☑️ Strict rate limiting (authRateLimiter - 5 req/min)
☑️ Small body size limit (BODY_SIZE_LIMITS.AUTH)
☑️ Content-Type validation
☑️ CSRF protection
☑️ Input validation
☑️ Password hashing (bcrypt/Argon2)
☑️ Secure cookies (HttpOnly, Secure, SameSite)
☑️ Generic error messages (don't leak info)
☑️ Audit logging
```

**Implementation:**
```typescript
export async function POST(request: NextRequest) {
  // Strict rate limiting
  const rateLimitResponse = await checkRateLimit(request, authRateLimiter);
  if (rateLimitResponse) return rateLimitResponse;

  // Security with smaller body limit
  const securityCheck = await validateApiSecurity(request, {
    maxBodySize: BODY_SIZE_LIMITS.AUTH,
    allowedContentTypes: ['application/json'],
    allowedMethods: ['POST'],
    validateOrigin: true,
  });
  if (securityCheck) return securityCheck;

  // Validate credentials
  const body = await request.json();
  const result = loginSchema.safeParse(body);
  if (!result.success) {
    // Generic error - don't reveal validation details
    return NextResponse.json(
      { error: 'Invalid credentials' },
      { status: 401 }
    );
  }

  // Authenticate (with secure password comparison)
  const user = await authenticateUser(result.data.email, result.data.password);
  if (!user) {
    // Generic error - don't reveal if email exists
    return NextResponse.json(
      { error: 'Invalid credentials' },
      { status: 401 }
    );
  }

  // Set secure session cookie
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

---

### ✅ File Upload Endpoints

```typescript
// Example: /api/upload, /api/attachments

☑️ Rate limiting (apiRateLimiter)
☑️ Large body size limit (BODY_SIZE_LIMITS.UPLOAD)
☑️ Content-Type validation (multipart/form-data)
☑️ CSRF protection
☑️ Authentication
☑️ Authorization
☑️ File type validation (allowlist)
☑️ File size validation
☑️ Filename sanitization
☑️ Virus scanning (production)
☑️ Secure storage
```

**Implementation:**
```typescript
export async function POST(request: NextRequest) {
  const rateLimitResponse = await checkRateLimit(request, apiRateLimiter);
  if (rateLimitResponse) return rateLimitResponse;

  const securityCheck = await validateApiSecurity(request, {
    maxBodySize: BODY_SIZE_LIMITS.UPLOAD,
    allowedContentTypes: ['multipart/form-data'],
    allowedMethods: ['POST'],
    validateOrigin: true,
  });
  if (securityCheck) return securityCheck;

  const user = await getCurrentUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get('file') as File;

  // Validate file type
  const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
  if (!allowedTypes.includes(file.type)) {
    return NextResponse.json(
      { error: 'Invalid file type' },
      { status: 400 }
    );
  }

  // Sanitize filename
  const filename = sanitizeString(file.name);

  // Store securely...
  return NextResponse.json({ success: true, filename });
}
```

---

### ✅ Webhook Configuration Endpoints

```typescript
// Example: /api/webhooks

☑️ Rate limiting (apiRateLimiter)
☑️ Body size validation
☑️ Content-Type validation
☑️ CSRF protection
☑️ Authentication
☑️ Authorization
☑️ URL validation (SSRF prevention)
☑️ Domain allowlisting
☑️ HTTPS-only enforcement
☑️ Webhook endpoint testing
```

**Implementation:**
```typescript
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
  const result = webhookSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json(
      { error: 'Validation Error' },
      { status: 400 }
    );
  }

  // Validate URL (SSRF prevention)
  const validatedUrl = validateUrl(result.data.url, ['https:']);
  if (!validatedUrl) {
    return NextResponse.json(
      { error: 'Invalid or unsafe URL' },
      { status: 400 }
    );
  }

  // Test webhook endpoint...
  return NextResponse.json({ success: true });
}
```

---

## Security Features Reference

### Rate Limiters

```typescript
import {
  apiRateLimiter,      // 100 req/min - Standard API
  authRateLimiter,     // 5 req/min - Auth endpoints
  staticRateLimiter,   // 1000 req/min - Static resources
  createRateLimiter,   // Custom limiter
} from '@/lib/api';
```

### Body Size Limits

```typescript
import { BODY_SIZE_LIMITS } from '@/lib/api';

BODY_SIZE_LIMITS.DEFAULT  // 1MB - General API
BODY_SIZE_LIMITS.JSON     // 100KB - JSON payloads
BODY_SIZE_LIMITS.AUTH     // 10KB - Auth requests
BODY_SIZE_LIMITS.UPLOAD   // 10MB - File uploads
```

### Validation Functions

```typescript
import {
  validateApiSecurity,  // All-in-one validation
  validateBodySize,     // Body size check
  validateContentType,  // Content-Type check
  validateMethod,       // HTTP method check
  validateOrigin,       // CSRF protection
  validateUrl,          // URL + SSRF prevention
  sanitizeString,       // XSS prevention
} from '@/lib/api';
```

---

## Common Patterns

### Pattern 1: Simple Authenticated Endpoint

```typescript
export async function GET(request: NextRequest) {
  const rateLimitResponse = await checkRateLimit(request, apiRateLimiter);
  if (rateLimitResponse) return rateLimitResponse;

  const user = await getCurrentUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  return NextResponse.json({ data: [] });
}
```

### Pattern 2: Full Security Stack

```typescript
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

  return NextResponse.json({ success: true });
}
```

### Pattern 3: Resource Authorization

```typescript
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const rateLimitResponse = await checkRateLimit(request, apiRateLimiter);
  if (rateLimitResponse) return rateLimitResponse;

  const user = await getCurrentUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Fetch resource
  const resource = await getResource(params.id);
  if (!resource) {
    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  }

  // Check ownership or permissions
  if (resource.userId !== user.id && !user.isAdmin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // Delete resource...
  return NextResponse.json({ success: true });
}
```

---

## Security Testing

### Test Rate Limiting

```bash
# Should return 429 after 100 requests
for i in {1..110}; do
  curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/api/test
done
```

### Test Body Size Limits

```bash
# Should return 413
curl -X POST http://localhost:3000/api/test \
  -H "Content-Type: application/json" \
  -d "$(python3 -c 'print("{\"data\":\"" + "a"*1000000 + "\"}")')"
```

### Test CSRF Protection

```bash
# Should return 403
curl -X POST http://localhost:3000/api/test \
  -H "Origin: http://evil.com" \
  -H "Content-Type: application/json" \
  -d '{"test": "data"}'
```

### Test Content-Type Validation

```bash
# Should return 415
curl -X POST http://localhost:3000/api/test \
  -H "Content-Type: text/plain" \
  -d "test data"
```

---

## Common Mistakes to Avoid

### ❌ Don't Skip Rate Limiting

```typescript
// Bad
export async function POST(request: NextRequest) {
  const user = await getCurrentUser(request);
  // ... no rate limiting
}

// Good
export async function POST(request: NextRequest) {
  const rateLimitResponse = await checkRateLimit(request);
  if (rateLimitResponse) return rateLimitResponse;
  // ...
}
```

### ❌ Don't Leak Information in Error Messages

```typescript
// Bad - reveals if email exists
return NextResponse.json(
  { error: 'Password incorrect' },
  { status: 401 }
);

// Good - generic error
return NextResponse.json(
  { error: 'Invalid credentials' },
  { status: 401 }
);
```

### ❌ Don't Trust User Input

```typescript
// Bad - SQL injection vulnerability
const query = `SELECT * FROM users WHERE id = ${userId}`;

// Good - parameterized query
const { data } = await supabase
  .from('users')
  .select('*')
  .eq('id', userId);
```

### ❌ Don't Skip CSRF Protection

```typescript
// Bad - no origin validation for POST
export async function POST(request: NextRequest) {
  const body = await request.json();
  // ... process request
}

// Good - validate origin
const securityCheck = await validateApiSecurity(request, {
  validateOrigin: true,
});
```

### ❌ Don't Allow Arbitrary URLs

```typescript
// Bad - SSRF vulnerability
const { url } = await request.json();
await fetch(url); // Can access internal services!

// Good - validate URL
const validatedUrl = validateUrl(url, ['https:']);
if (!validatedUrl) {
  return NextResponse.json({ error: 'Invalid URL' }, { status: 400 });
}
await fetch(validatedUrl);
```

---

## Production Checklist

Before deploying to production:

- [ ] All API routes have rate limiting
- [ ] Authentication required on protected routes
- [ ] Authorization checks implemented
- [ ] Input validation with schemas
- [ ] CSRF protection enabled for state-changing operations
- [ ] Body size limits configured
- [ ] Security headers enabled in next.config.js
- [ ] HTTPS enforced (enable HSTS header)
- [ ] Error messages don't leak sensitive information
- [ ] Database queries use parameterization
- [ ] External URLs validated and allowlisted
- [ ] File uploads validated and scanned
- [ ] Secrets stored securely (not in code)
- [ ] Security logging enabled
- [ ] Rate limiting upgraded to Redis (if multi-instance)
- [ ] Penetration testing completed
- [ ] Security headers verified (securityheaders.com)

---

## Additional Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP API Security Top 10](https://owasp.org/www-project-api-security/)
- [Next.js Security Best Practices](https://nextjs.org/docs/app/building-your-application/configuring/security-headers)
- [Full Security Documentation](./SECURITY.md)
- [Example Implementation](./examples/secure-api-route.example.ts)
