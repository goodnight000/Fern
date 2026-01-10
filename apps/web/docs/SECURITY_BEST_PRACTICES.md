# Backend Security Best Practices for Fern

## Core Principles

1. **Never trust user input** - Always validate and sanitize
2. **Defense in depth** - Multiple layers of security
3. **Fail securely** - Errors should not leak information
4. **Principle of least privilege** - Minimal access rights
5. **Security by default** - Secure settings out of the box

## Input Validation & Sanitization

### SQL LIKE Patterns (Critical)

Always escape wildcards when using LIKE/ILIKE patterns:

```typescript
import { escapeSqlLikePattern } from '@/lib/api';

// ✅ CORRECT
const escaped = escapeSqlLikePattern(userInput);
query = query.ilike('field', `%${escaped}%`);

// ❌ WRONG - SQL injection vulnerability
query = query.ilike('field', `%${userInput}%`);
```

### General Input Validation

```typescript
import { sanitizeInput, isSafeInput } from '@/lib/api';

// Option 1: Full sanitization
try {
  const safe = sanitizeInput(userInput, {
    maxLength: 500,
    allowWildcards: false
  });
} catch (error) {
  return errorResponse('Invalid input', 400);
}

// Option 2: Just validation
if (!isSafeInput(userInput)) {
  return errorResponse('Invalid characters', 400);
}
```

### Schema Validation with Zod

Always use Zod schemas for request validation:

```typescript
import { z } from 'zod';
import { parseBody, parseQuery } from '@/lib/api';

const SearchSchema = z.object({
  query: z.string().min(1).max(500),
  limit: z.number().int().min(1).max(100).default(20),
});

// Automatically validates and returns typed data
const body = await parseBody(request, SearchSchema);
if ('error' in body) return body.error;

// body.data is now type-safe and validated
```

## Authentication & Authorization

### Always Require Authentication

```typescript
import { requireAuth } from '@/lib/api';

export async function GET(request: Request) {
  // This must be the first line of your handler
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  // Now you have auth.user.id safely
  const userId = auth.user.id;
}
```

### Row Level Security (RLS)

Always filter by user_id to prevent data leakage:

```typescript
// ✅ CORRECT - Only fetch user's own data
const { data } = await supabase
  .from('contacts')
  .select('*')
  .eq('user_id', auth.user.id);

// ❌ WRONG - Could expose other users' data
const { data } = await supabase
  .from('contacts')
  .select('*');
```

### Authorization Checks

```typescript
// Check ownership before updates/deletes
const { data: existing } = await supabase
  .from('contacts')
  .select('user_id')
  .eq('id', contactId)
  .single();

if (!existing || existing.user_id !== auth.user.id) {
  return errorResponse('Unauthorized', 403);
}

// Proceed with update/delete
```

## Database Security

### Always Use Parameterized Queries

```typescript
// ✅ CORRECT - Supabase uses parameterized queries
const { data } = await supabase
  .from('users')
  .select('*')
  .eq('email', userEmail);

// ❌ WRONG - Never construct raw SQL with user input
// (Not applicable with Supabase, but important to know)
```

### Escape LIKE Wildcards

```typescript
import { escapeSqlLikePattern } from '@/lib/api';

// ✅ CORRECT
const escaped = escapeSqlLikePattern(searchTerm);
query = query.ilike('name', `%${escaped}%`);

// ❌ WRONG
query = query.ilike('name', `%${searchTerm}%`);
```

### Limit Query Results

```typescript
// Always paginate large result sets
const limit = Math.min(query.data.limit ?? 50, 100);
const offset = query.data.offset ?? 0;

dbQuery = dbQuery
  .range(offset, offset + limit - 1)
  .limit(limit);
```

## Error Handling

### Never Leak Sensitive Information

```typescript
import { handleSupabaseError } from '@/lib/api';

const { data, error } = await supabase.from('table').select('*');

// ✅ CORRECT - Sanitized error messages
if (error) return handleSupabaseError(error);

// ❌ WRONG - Leaks internal details
if (error) {
  return Response.json({ error: error.message }, { status: 500 });
}
```

### Log Errors Securely

```typescript
import { secureLogger } from '@/lib/api/secure-logger';

try {
  // ... operation
} catch (error) {
  // Log full error internally (with sensitive data redacted)
  secureLogger.error('Operation failed', {
    userId: auth.user.id,
    operation: 'create_contact',
    error: error.message
  });

  // Return generic error to user
  return errorResponse('An error occurred', 500);
}
```

### Handle Specific Error Cases

```typescript
const { data, error } = await supabase
  .from('contacts')
  .insert(contactData);

if (error) {
  // Handle specific errors appropriately
  if (error.code === '23505') {
    // Unique constraint violation
    return errorResponse('Contact already exists', 409);
  }

  if (error.code === '23503') {
    // Foreign key violation
    return errorResponse('Invalid reference', 400);
  }

  // Generic error for unexpected cases
  return handleSupabaseError(error);
}
```

## API Security

### Rate Limiting

```typescript
import { rateLimit } from '@/lib/api';

export async function POST(request: Request) {
  // Apply rate limiting early
  const rateLimitResult = await rateLimit(request, {
    maxRequests: 100,
    windowMs: 60000, // 1 minute
    identifier: 'contacts-search', // Unique per endpoint
  });

  if ('error' in rateLimitResult) return rateLimitResult.error;

  // ... rest of handler
}
```

### CORS Configuration

```typescript
// Set strict CORS headers
const headers = {
  'Access-Control-Allow-Origin': process.env.ALLOWED_ORIGIN || 'http://localhost:3000',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400', // 24 hours
};
```

### Security Headers

```typescript
// Always set security headers
const securityHeaders = {
  'Content-Security-Policy': "default-src 'self'",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};
```

## Secret Management

### Environment Variables

```typescript
// ✅ CORRECT - Use environment variables
const apiKey = process.env.OPENAI_API_KEY;

if (!apiKey) {
  throw new Error('OPENAI_API_KEY not configured');
}

// ❌ WRONG - Never hardcode secrets
const apiKey = 'sk-proj-abc123...';
```

### Never Commit Secrets

```bash
# .gitignore should include:
.env
.env.local
.env.*.local
credentials.json
secrets/
```

### Validate Environment Variables

```typescript
// At application startup
const requiredEnvVars = [
  'SUPABASE_URL',
  'SUPABASE_ANON_KEY',
  'OPENAI_API_KEY',
];

for (const varName of requiredEnvVars) {
  if (!process.env[varName]) {
    throw new Error(`Missing required environment variable: ${varName}`);
  }
}
```

## Session Security

### Cookie Configuration

```typescript
const cookieOptions = {
  httpOnly: true,        // Prevent XSS access
  secure: true,          // HTTPS only
  sameSite: 'strict',    // CSRF protection
  maxAge: 3600,          // 1 hour
  path: '/',
};
```

### Session Validation

```typescript
// Validate session on every request
const session = await getSession(request);

if (!session || session.expiresAt < Date.now()) {
  return errorResponse('Session expired', 401);
}

// Check for session fixation
if (session.ipAddress !== getRequestIP(request)) {
  await invalidateSession(session.id);
  return errorResponse('Security violation', 401);
}
```

## External Requests

### Allowlist Destinations

```typescript
const ALLOWED_APIS = [
  'api.openai.com',
  'api.anthropic.com',
];

function isAllowedDestination(url: string): boolean {
  const hostname = new URL(url).hostname;
  return ALLOWED_APIS.includes(hostname);
}

// Validate before making request
if (!isAllowedDestination(destinationUrl)) {
  return errorResponse('Invalid destination', 400);
}
```

### Prevent SSRF

```typescript
// Block internal/private IP ranges
function isPublicIP(url: string): boolean {
  const hostname = new URL(url).hostname;

  const privateRanges = [
    /^127\./,              // Loopback
    /^10\./,               // Private Class A
    /^172\.(1[6-9]|2[0-9]|3[0-1])\./,  // Private Class B
    /^192\.168\./,         // Private Class C
    /^169\.254\./,         // Link-local
    /^localhost$/i,        // Localhost
  ];

  return !privateRanges.some(range => range.test(hostname));
}
```

### Timeout and Size Limits

```typescript
// Set reasonable timeouts
const response = await fetch(url, {
  signal: AbortSignal.timeout(10000), // 10 seconds
});

// Limit response size
const maxSize = 10 * 1024 * 1024; // 10MB
const contentLength = response.headers.get('content-length');

if (contentLength && parseInt(contentLength) > maxSize) {
  throw new Error('Response too large');
}
```

## Logging & Monitoring

### Security Event Logging

```typescript
import { secureLogger } from '@/lib/api/secure-logger';

// Log authentication events
secureLogger.auth('User login', {
  userId: user.id,
  ipAddress: getRequestIP(request),
  userAgent: request.headers.get('user-agent'),
});

// Log authorization failures
secureLogger.warn('Unauthorized access attempt', {
  userId: auth.user.id,
  resource: 'contact',
  resourceId: contactId,
});

// Log suspicious activity
if (failedAttempts > 5) {
  secureLogger.security('Multiple failed login attempts', {
    email: loginEmail,
    ipAddress: getRequestIP(request),
    attempts: failedAttempts,
  });
}
```

### PII Redaction

```typescript
// Never log sensitive data
secureLogger.info('User created', {
  userId: user.id,
  email: redactEmail(user.email), // user@***.com
  // ❌ Don't log: password, tokens, SSN, credit cards
});

function redactEmail(email: string): string {
  const [name, domain] = email.split('@');
  return `${name.slice(0, 2)}***@${domain}`;
}
```

## Testing Security

### Security Test Cases

```typescript
describe('Contact search security', () => {
  it('should prevent SQL injection via wildcards', async () => {
    const maliciousInput = '%';
    const response = await fetch('/api/contacts?search=' + maliciousInput);
    const data = await response.json();

    // Should not return all contacts
    expect(data.data).not.toHaveLength(allContactsCount);
  });

  it('should prevent unauthorized access', async () => {
    const response = await fetch('/api/contacts', {
      headers: { Authorization: 'Bearer invalid_token' }
    });

    expect(response.status).toBe(401);
  });

  it('should not leak error details', async () => {
    // Trigger a database error
    const response = await fetch('/api/contacts', {
      method: 'POST',
      body: JSON.stringify({ invalid: 'data' })
    });

    const error = await response.json();

    // Should not contain database internals
    expect(error.message).not.toMatch(/table|column|database/i);
  });
});
```

## Security Checklist for New Endpoints

Use this checklist when creating new API endpoints:

- [ ] Authentication required (`requireAuth()`)
- [ ] User authorization checked (RLS, ownership)
- [ ] Input validated with Zod schema
- [ ] SQL LIKE patterns escaped (`escapeSqlLikePattern`)
- [ ] Query results limited (pagination)
- [ ] Errors handled securely (`handleSupabaseError`)
- [ ] Rate limiting applied
- [ ] Security headers set
- [ ] Logging implemented (no PII)
- [ ] Unit tests include security cases
- [ ] Documentation updated

## Code Review Security Checklist

When reviewing PRs, verify:

- [ ] No hardcoded secrets or credentials
- [ ] User input is validated and sanitized
- [ ] SQL queries use parameterization
- [ ] LIKE patterns are escaped
- [ ] Authentication is required
- [ ] Authorization is enforced
- [ ] Errors don't leak sensitive info
- [ ] Rate limiting is implemented
- [ ] External requests are validated
- [ ] Logging doesn't contain PII

## Common Vulnerabilities to Avoid

### 1. SQL Injection
```typescript
// ❌ WRONG
query.ilike('name', `%${userInput}%`)

// ✅ CORRECT
query.ilike('name', `%${escapeSqlLikePattern(userInput)}%`)
```

### 2. Broken Authentication
```typescript
// ❌ WRONG - No auth check
export async function GET(request: Request) {
  const data = await supabase.from('contacts').select('*');

// ✅ CORRECT
export async function GET(request: Request) {
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;
```

### 3. Information Disclosure
```typescript
// ❌ WRONG - Leaks stack trace
catch (error) {
  return Response.json({ error: error.stack }, { status: 500 });

// ✅ CORRECT
catch (error) {
  secureLogger.error('Error occurred', error);
  return errorResponse('An error occurred', 500);
```

### 4. Missing Authorization
```typescript
// ❌ WRONG - No ownership check
const { data } = await supabase
  .from('contacts')
  .delete()
  .eq('id', contactId);

// ✅ CORRECT
const { data } = await supabase
  .from('contacts')
  .delete()
  .eq('id', contactId)
  .eq('user_id', auth.user.id);
```

### 5. SSRF
```typescript
// ❌ WRONG - No validation
const response = await fetch(userProvidedUrl);

// ✅ CORRECT
if (!isAllowedDestination(userProvidedUrl)) {
  return errorResponse('Invalid URL', 400);
}
```

## Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP Cheat Sheets](https://cheatsheetseries.owasp.org/)
- [Supabase Security](https://supabase.com/docs/guides/auth/security)
- [SQL Security Guide](/docs/SQL_SECURITY_GUIDE.md)
- [Security Fixes Documentation](/docs/SECURITY_FIXES.md)

## Contact Security Team

For security concerns or questions:
- Email: security@fern.app
- Slack: #security
- Emergency: Use security incident response process

---

**Remember:** Security is everyone's responsibility. When in doubt, ask the security team.
