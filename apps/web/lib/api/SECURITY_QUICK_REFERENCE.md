# Security Quick Reference Card

Quick copy-paste snippets for implementing secure API routes.

## 🚀 Quick Start - Minimal Secure API Route

### Simple GET Request
```typescript
import { requireAuth, parseQuery, successResponse } from '@/lib/api';
import { QuerySchema } from '@/lib/schemas';

export async function GET(request: Request) {
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  const query = parseQuery(request, QuerySchema);
  if ('error' in query) return query.error;

  // Fetch data...
  return successResponse(data);
}
```

### Simple POST Request
```typescript
import { requireAuth, parseBody, successResponse } from '@/lib/api';
import { CreateSchema } from '@/lib/schemas';

export async function POST(request: Request) {
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  const body = await parseBody(request, CreateSchema);
  if ('error' in body) return body.error;

  // Create resource...
  return successResponse(data, 201);
}
```

## 🛡️ Full Security Stack

### Comprehensive Secure POST
```typescript
import {
  requireAuth,
  parseBody,
  validateApiSecurity,
  BODY_SIZE_LIMITS,
  successResponse,
  handleSupabaseError,
  secureLogger,
} from '@/lib/api';

export async function POST(request: NextRequest) {
  // 1. Security validation
  const securityCheck = await validateApiSecurity(request, {
    maxBodySize: BODY_SIZE_LIMITS.JSON,
    allowedContentTypes: ['application/json'],
    allowedMethods: ['POST'],
    validateOrigin: true,
  });
  if (securityCheck) return securityCheck;

  // 2. Authentication
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  // 3. Input validation
  const body = await parseBody(request, CreateItemSchema);
  if ('error' in body) return body.error;

  // 4. Database operation
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from('items')
    .insert({ user_id: auth.user.id, ...body.data })
    .select()
    .single();

  if (error) {
    secureLogger.databaseError('Error creating item', error);
    return handleSupabaseError(error);
  }

  // 5. Success
  return successResponse(data, 201);
}
```

## 🔍 Common Patterns

### Search with SQL Injection Protection
```typescript
import { escapeSqlLikePattern } from '@/lib/api';

const escapedSearch = escapeSqlLikePattern(query.data.search);
dbQuery = dbQuery.ilike('name', `%${escapedSearch}%`);
```

### Resource Ownership Check
```typescript
const { data: item } = await supabase
  .from('items')
  .select('user_id')
  .eq('id', params.id)
  .single();

if (!item || item.user_id !== auth.user.id) {
  return forbidden('Access denied');
}
```

### File Upload Validation
```typescript
const sizeCheck = await validateBodySize(request, BODY_SIZE_LIMITS.UPLOAD);
if (sizeCheck) return sizeCheck;

const contentTypeCheck = validateContentType(request, ['multipart/form-data']);
if (contentTypeCheck) return contentTypeCheck;
```

### Custom Rate Limiting
```typescript
import { checkRateLimit, authRateLimiter } from '@/lib/api';

const rateLimitCheck = await checkRateLimit(request, authRateLimiter);
if (rateLimitCheck) return rateLimitCheck;
```

## 📝 Secure Logging

```typescript
import { secureLogger } from '@/lib/api';

// Info logging
secureLogger.info('User action', { userId: user.id });

// Warning
secureLogger.warn('Validation failed', { field: 'email' });

// Error
secureLogger.error('Operation failed', error);

// Database error
secureLogger.databaseError('Query failed', dbError);

// Security event
secureLogger.securityEvent('Suspicious activity', { ip, attempt });
```

## 🎯 Validation Schemas

### Basic Zod Schema
```typescript
import { z } from 'zod';

const CreateItemSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  tags: z.array(z.string()).max(10).optional(),
});
```

### Query Parameters Schema
```typescript
const QuerySchema = z.object({
  search: z.string().optional(),
  limit: z.number().min(1).max(100).default(50),
  offset: z.number().min(0).default(0),
});
```

## 🔐 Security Constants

```typescript
import { BODY_SIZE_LIMITS } from '@/lib/api';

BODY_SIZE_LIMITS.DEFAULT   // 1MB - General API
BODY_SIZE_LIMITS.JSON      // 100KB - JSON payloads
BODY_SIZE_LIMITS.AUTH      // 10KB - Auth requests
BODY_SIZE_LIMITS.UPLOAD    // 10MB - File uploads
```

## ⚡ Response Helpers

```typescript
import {
  successResponse,
  errorResponse,
  badRequest,
  unauthorized,
  forbidden,
  notFound,
} from '@/lib/api';

// Success
return successResponse(data);           // 200 OK
return successResponse(data, 201);      // 201 Created

// Errors
return badRequest('Invalid input');     // 400
return unauthorized('Login required');  // 401
return forbidden('Access denied');      // 403
return notFound('Item not found');      // 404
```

## 🧪 Testing Security

```typescript
import { describe, it, expect } from 'vitest';
import { validateBodySize, BODY_SIZE_LIMITS } from '@/lib/api';

describe('API Security', () => {
  it('should reject oversized bodies', async () => {
    const request = new NextRequest('http://localhost/api/test', {
      headers: { 'content-length': '999999' },
    });

    const response = await validateBodySize(request, BODY_SIZE_LIMITS.JSON);
    expect(response?.status).toBe(413);
  });
});
```

## 📋 Security Checklist

For every new API route:

- [ ] Authentication check (`requireAuth`)
- [ ] Input validation (`parseBody`/`parseQuery` with schema)
- [ ] SQL injection protection (`escapeSqlLikePattern`)
- [ ] Resource ownership check (user_id validation)
- [ ] Secure error handling (`handleSupabaseError`)
- [ ] Secure logging (`secureLogger`)
- [ ] Appropriate status codes (201, 204, 400, 401, 403, 404)

For sensitive endpoints add:

- [ ] Body size validation (`validateBodySize`)
- [ ] Content-Type validation (`validateContentType`)
- [ ] Origin validation (`validateOrigin`)
- [ ] Custom rate limiting (`checkRateLimit`)

## 🚨 Common Mistakes to Avoid

❌ **Don't** expose raw database errors
```typescript
// BAD
return NextResponse.json({ error: error.message }, { status: 500 });

// GOOD
return handleSupabaseError(error);
```

❌ **Don't** skip input validation
```typescript
// BAD
const body = await request.json();

// GOOD
const body = await parseBody(request, Schema);
if ('error' in body) return body.error;
```

❌ **Don't** forget SQL escaping
```typescript
// BAD
dbQuery.ilike('name', `%${userInput}%`);

// GOOD
const escaped = escapeSqlLikePattern(userInput);
dbQuery.ilike('name', `%${escaped}%`);
```

❌ **Don't** skip ownership checks
```typescript
// BAD
await supabase.from('items').delete().eq('id', params.id);

// GOOD
await supabase.from('items').delete()
  .eq('id', params.id)
  .eq('user_id', auth.user.id);
```

## 🔗 Import Shortcuts

Everything exported from `/lib/api`:

```typescript
import {
  // Auth
  requireAuth,

  // Validation
  parseBody,
  parseQuery,
  validateApiSecurity,
  validateBodySize,
  validateContentType,
  validateMethod,
  validateOrigin,
  validateUrl,

  // Responses
  successResponse,
  paginatedResponse,
  errorResponse,
  badRequest,
  unauthorized,
  forbidden,
  notFound,
  handleSupabaseError,

  // Security
  BODY_SIZE_LIMITS,
  escapeSqlLikePattern,
  sanitizeString,

  // Rate Limiting
  checkRateLimit,
  apiRateLimiter,
  authRateLimiter,

  // Logging
  secureLogger,
} from '@/lib/api';
```

## 📖 Documentation Links

- Main docs: `/lib/api/SECURITY.md`
- Checklist: `/lib/api/SECURITY_CHECKLIST.md`
- Logging guide: `/lib/api/SECURE_LOGGING_GUIDE.md`
- Quick start: `/lib/api/QUICKSTART.md`
- Templates: `/lib/api/examples/secure-api-route-template.ts`
- Tests: `/lib/api/examples/security-testing-examples.ts`

---

**Pro Tip**: Copy the "Comprehensive Secure POST" example above and modify it for your needs. It includes all security best practices.
