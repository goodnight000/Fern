# SQL Injection Security Fixes

## Overview

This document details the SQL injection vulnerabilities that were identified and fixed in the Fern application's search functionality. All fixes have been implemented to prevent malicious users from manipulating SQL queries through special characters in LIKE patterns.

## Vulnerabilities Fixed

### Issue C-1: SQL Injection in Contacts Search

**File:** `/Users/charleszheng/Desktop/Ideas/Fern/apps/web/app/api/contacts/route.ts`
**Line:** 47
**Severity:** High

#### Vulnerability Description

The contact search endpoint directly interpolated user input into an SQL LIKE pattern without escaping special characters:

```typescript
// VULNERABLE CODE (BEFORE FIX)
if (query.data.search) {
  dbQuery = dbQuery.ilike('name', `%${query.data.search}%`);
}
```

**Attack Vector:**
- An attacker could input `%` to match all records
- An attacker could use `_` to match any single character
- An attacker could use `\` to escape the escape character itself

**Example Attacks:**
```typescript
// Input: "%"
// Query becomes: WHERE name ILIKE '%%'
// Result: Returns ALL contacts (bypasses search filter)

// Input: "admin_"
// Query becomes: WHERE name ILIKE '%admin_%'
// Result: Matches "admin1", "adminX", etc. (information disclosure)

// Input: "test\%anything"
// Query becomes: WHERE name ILIKE '%test\%anything%'
// Result: Unpredictable behavior depending on database escaping
```

#### Fix Applied

```typescript
// SECURE CODE (AFTER FIX)
import { escapeSqlLikePattern } from '@/lib/api';

if (query.data.search) {
  const escapedSearch = escapeSqlLikePattern(query.data.search);
  dbQuery = dbQuery.ilike('name', `%${escapedSearch}%`);
}
```

The `escapeSqlLikePattern` function escapes all SQL LIKE special characters:
- `%` → `\%` (literal percent sign)
- `_` → `\_` (literal underscore)
- `\` → `\\` (literal backslash)

### Issue H-1: Incomplete SQL Pattern Escaping in Semantic Search

**File:** `/Users/charleszheng/Desktop/Ideas/Fern/apps/web/app/api/contacts/search/route.ts`
**Lines:** 45-59
**Severity:** High

#### Vulnerability Description

The semantic search endpoint had manual escaping logic that was incomplete and inconsistent:

```typescript
// VULNERABLE CODE (BEFORE FIX)
const searchQuery = body.data.query
  .replace(/%/g, '\\%')
  .replace(/_/g, '\\_');
```

**Issues:**
1. Did not escape backslash (`\`) first, leading to incorrect escaping
2. Manual escaping is error-prone and may miss edge cases
3. Not using a centralized, tested escaping function

**Attack Vector:**
```typescript
// Input: "test\%data"
// Manual escaping: "test\\%data" (incorrect - backslash not escaped first)
// Correct escaping: "test\\\%data" (backslash escaped, then percent escaped)
```

#### Fix Applied

```typescript
// SECURE CODE (AFTER FIX)
import { escapeSqlLikePattern } from '@/lib/api';

const searchQuery = escapeSqlLikePattern(body.data.query);
```

Now uses the centralized `escapeSqlLikePattern` function which:
1. Escapes backslash FIRST to prevent double-escaping issues
2. Then escapes `%` and `_` wildcards
3. Is thoroughly tested with edge cases

## Security Infrastructure Added

### 1. SQL Sanitization Utilities

**File:** `/Users/charleszheng/Desktop/Ideas/Fern/apps/web/lib/api/sql-sanitization.ts`

Created a comprehensive security module with three main functions:

#### `escapeSqlLikePattern(input: string): string`

Escapes special characters in SQL LIKE patterns to prevent injection attacks.

```typescript
// Example usage
const userInput = "test%_data";
const safe = escapeSqlLikePattern(userInput);
// Result: "test\\%\\_data"

// Use in query
const { data } = await supabase
  .from('contacts')
  .ilike('name', `%${safe}%`);
```

**Key Features:**
- Escapes backslash first to prevent escape sequence manipulation
- Escapes `%` wildcard (matches any sequence)
- Escapes `_` wildcard (matches single character)
- Returns empty string for null/undefined input
- Preserves all other characters including Unicode

#### `isSafeInput(input: string): boolean`

Validates that input contains only safe characters, blocking common SQL injection patterns.

```typescript
// Example usage
if (!isSafeInput(userInput)) {
  throw new Error('Invalid characters in input');
}
```

**Blocks:**
- Single quotes (`'`)
- Double quotes (`"`)
- Backticks (`` ` ``)
- Semicolons (`;`)
- SQL comment sequences (`--`)
- Null bytes (`\x00`)

**Allows:**
- Alphanumeric characters
- Common punctuation (`.`, `,`, `!`, `@`, `#`, etc.)
- Whitespace
- Unicode characters

#### `sanitizeInput(input: string, options?): string`

Comprehensive sanitization combining validation and escaping.

```typescript
// Example usage
try {
  const safe = sanitizeInput(userInput, {
    allowWildcards: false,  // Escape % and _
    maxLength: 1000         // Maximum length
  });
  // Use safe input in query
} catch (error) {
  return errorResponse('Invalid search input', 400);
}
```

**Features:**
- Trims whitespace
- Validates input length (default max: 1000 characters)
- Checks for dangerous characters using `isSafeInput`
- Escapes wildcards (unless `allowWildcards: true`)
- Throws descriptive errors for invalid input

### 2. Comprehensive Test Suite

**File:** `/Users/charleszheng/Desktop/Ideas/Fern/apps/web/lib/api/__tests__/sql-sanitization.test.ts`

Created 50+ unit tests covering:

- **Basic escaping:** Single and multiple special characters
- **Edge cases:** Empty strings, whitespace, Unicode
- **Attack scenarios:** SQL injection attempts, wildcard manipulation
- **Validation:** Character allowlists, length limits
- **Integration:** Real-world usage patterns

**Test Coverage:**
- `escapeSqlLikePattern`: 15 test cases
- `isSafeInput`: 13 test cases
- `sanitizeInput`: 14 test cases
- Integration scenarios: 8 test cases

## Security Best Practices Implemented

### 1. Defense in Depth

Multiple layers of security:
1. **Input validation** - `isSafeInput()` blocks obviously malicious input
2. **Escaping** - `escapeSqlLikePattern()` neutralizes wildcards
3. **Parameterization** - Supabase client uses prepared statements
4. **Length limits** - Prevents buffer overflow and DoS attacks

### 2. Centralized Security Functions

- All escaping logic in one place (`sql-sanitization.ts`)
- Exported through main API module (`@/lib/api`)
- Thoroughly tested and documented
- Easy to audit and maintain

### 3. Secure Defaults

- `sanitizeInput()` escapes wildcards by default
- Maximum length limit (1000 chars) prevents abuse
- Fails securely with clear error messages

### 4. Comprehensive Testing

- Unit tests for all functions
- Edge case coverage
- Attack scenario validation
- Integration tests with realistic queries

## Migration Guide

### For Existing Code

If you have other endpoints using LIKE patterns, update them as follows:

**Before:**
```typescript
if (searchTerm) {
  query = query.ilike('field', `%${searchTerm}%`);
}
```

**After:**
```typescript
import { escapeSqlLikePattern } from '@/lib/api';

if (searchTerm) {
  const escaped = escapeSqlLikePattern(searchTerm);
  query = query.ilike('field', `%${escaped}%`);
}
```

### For New Code

Always use the sanitization utilities when accepting user input for database queries:

```typescript
import { sanitizeInput, escapeSqlLikePattern } from '@/lib/api';

// Option 1: Full sanitization with validation
try {
  const safe = sanitizeInput(userInput, { maxLength: 500 });
  query = query.ilike('field', `%${safe}%`);
} catch (error) {
  return errorResponse('Invalid input', 400);
}

// Option 2: Just escaping (if validation is done elsewhere)
const escaped = escapeSqlLikePattern(userInput);
query = query.ilike('field', `%${escaped}%`);
```

## Verification

### Manual Testing

Test the fixed endpoints with malicious input to verify protection:

```bash
# Test contacts search endpoint
curl -X GET "http://localhost:3000/api/contacts?search=%" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Should return only contacts with literal "%" in name, not all contacts

# Test semantic search endpoint
curl -X POST "http://localhost:3000/api/contacts/search" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"query":"test_%data"}'

# Should match literal "test_%data", not "test_Xdata"
```

### Automated Testing

Run the test suite:

```bash
# Run all API tests
npm test lib/api/__tests__/sql-sanitization.test.ts

# Run with coverage
npm test -- --coverage lib/api/__tests__/sql-sanitization.test.ts
```

## Security Checklist

- [x] All user input is validated before use in SQL queries
- [x] SQL LIKE wildcards (`%`, `_`, `\`) are properly escaped
- [x] Centralized sanitization functions are used consistently
- [x] Comprehensive test coverage for edge cases and attacks
- [x] Documentation for developers on secure usage
- [x] Input length limits to prevent DoS attacks
- [x] Error messages don't leak sensitive information

## Additional Recommendations

### 1. Content Security Policy (CSP)

Consider adding CSP headers to prevent XSS attacks:

```typescript
// In middleware or API responses
headers: {
  'Content-Security-Policy': "default-src 'self'; script-src 'self'",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
}
```

### 2. Rate Limiting

Add rate limiting to search endpoints to prevent abuse:

```typescript
import { rateLimit } from '@/lib/api';

export async function GET(request: Request) {
  const rateLimitResult = await rateLimit(request, {
    maxRequests: 100,
    windowMs: 60000, // 1 minute
  });
  if ('error' in rateLimitResult) return rateLimitResult.error;

  // ... rest of endpoint
}
```

### 3. Input Validation Schemas

Leverage Zod schemas for comprehensive input validation:

```typescript
import { z } from 'zod';

const SearchSchema = z.object({
  search: z.string()
    .min(1, 'Search term required')
    .max(500, 'Search term too long')
    .regex(/^[a-zA-Z0-9\s@.-]+$/, 'Invalid characters'),
});
```

### 4. Security Audit Schedule

- **Monthly:** Review new code for security issues
- **Quarterly:** Run automated security scans
- **Annually:** Professional penetration testing

### 5. Logging and Monitoring

Log suspicious search patterns:

```typescript
if (searchTerm.includes("'") || searchTerm.includes('--')) {
  logger.warn('Suspicious search attempt', {
    userId: auth.user.id,
    searchTerm,
    endpoint: '/api/contacts',
  });
}
```

## References

- [OWASP SQL Injection Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)
- [PostgreSQL LIKE Pattern Matching](https://www.postgresql.org/docs/current/functions-matching.html)
- [Supabase Security Best Practices](https://supabase.com/docs/guides/auth/security)

## Contact

For security concerns or questions about these fixes, contact the development team.

---

**Last Updated:** 2026-01-10
**Version:** 1.0.0
**Status:** Implemented and Tested
