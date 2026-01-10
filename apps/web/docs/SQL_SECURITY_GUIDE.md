# SQL Security Quick Reference Guide

## TL;DR - Always Escape User Input in LIKE Patterns

```typescript
// ❌ VULNERABLE - Never do this
const { data } = await supabase
  .from('table')
  .ilike('column', `%${userInput}%`);

// ✅ SECURE - Always do this
import { escapeSqlLikePattern } from '@/lib/api';

const escaped = escapeSqlLikePattern(userInput);
const { data } = await supabase
  .from('table')
  .ilike('column', `%${escaped}%`);
```

## Why This Matters

SQL LIKE patterns use special wildcard characters:
- `%` matches any sequence of characters
- `_` matches any single character
- `\` is the escape character

Without escaping, attackers can:
1. **Bypass filters** by injecting `%` to match everything
2. **Enumerate data** using `_` to match single characters
3. **Information disclosure** through pattern manipulation

## Quick Start Examples

### Basic Search

```typescript
import { escapeSqlLikePattern } from '@/lib/api';

export async function GET(request: Request) {
  const { search } = parseQuery(request);

  let query = supabase.from('contacts').select('*');

  if (search) {
    const escaped = escapeSqlLikePattern(search);
    query = query.ilike('name', `%${escaped}%`);
  }

  return successResponse(await query);
}
```

### Multi-Field Search

```typescript
import { escapeSqlLikePattern } from '@/lib/api';

const escaped = escapeSqlLikePattern(searchTerm);

const { data } = await supabase
  .from('contacts')
  .select('*')
  .or(
    `name.ilike.%${escaped}%,` +
    `email.ilike.%${escaped}%,` +
    `company.ilike.%${escaped}%`
  );
```

### With Full Validation

```typescript
import { sanitizeInput } from '@/lib/api';

try {
  // Validates AND escapes
  const safe = sanitizeInput(userInput, {
    maxLength: 500,
    allowWildcards: false
  });

  query = query.ilike('field', `%${safe}%`);
} catch (error) {
  return errorResponse('Invalid search input', 400);
}
```

## Available Functions

### `escapeSqlLikePattern(input: string): string`

**Use when:** You need to escape wildcards in LIKE patterns

```typescript
escapeSqlLikePattern("test%data")  // → "test\\%data"
escapeSqlLikePattern("admin_")     // → "admin\\_"
escapeSqlLikePattern("path\\file") // → "path\\\\file"
```

### `isSafeInput(input: string): boolean`

**Use when:** You need to validate input contains no SQL injection characters

```typescript
if (!isSafeInput(userInput)) {
  throw new Error('Invalid characters');
}
```

Blocks: `'`, `"`, `` ` ``, `;`, `--`, null bytes

### `sanitizeInput(input: string, options?): string`

**Use when:** You need comprehensive validation + escaping

```typescript
const safe = sanitizeInput(userInput, {
  allowWildcards: false,  // Escape % and _
  maxLength: 1000         // Max length
});
```

## Common Patterns

### Pattern 1: Simple Text Search

```typescript
import { escapeSqlLikePattern } from '@/lib/api';

if (query.data.search) {
  const escaped = escapeSqlLikePattern(query.data.search);
  dbQuery = dbQuery.ilike('name', `%${escaped}%`);
}
```

### Pattern 2: Case-Sensitive Search

```typescript
import { escapeSqlLikePattern } from '@/lib/api';

if (query.data.search) {
  const escaped = escapeSqlLikePattern(query.data.search);
  dbQuery = dbQuery.like('code', `${escaped}%`); // Starts with
}
```

### Pattern 3: Multiple Fields with OR

```typescript
import { escapeSqlLikePattern } from '@/lib/api';

const escaped = escapeSqlLikePattern(searchTerm);
dbQuery = dbQuery.or(
  `field1.ilike.%${escaped}%,` +
  `field2.ilike.%${escaped}%`
);
```

### Pattern 4: With Error Handling

```typescript
import { sanitizeInput } from '@/lib/api';

try {
  const safe = sanitizeInput(query.data.search, { maxLength: 200 });
  dbQuery = dbQuery.ilike('name', `%${safe}%`);
} catch (error) {
  return errorResponse('Invalid search query', 400);
}
```

## Attack Scenarios Prevented

### Attack 1: Match Everything

```typescript
// Attacker input: "%"
// Without escaping: WHERE name ILIKE '%%' → matches ALL records
// With escaping: WHERE name ILIKE '%\%%' → matches literal "%"
```

### Attack 2: Single Character Enumeration

```typescript
// Attacker input: "admin_"
// Without escaping: WHERE username ILIKE '%admin_%' → matches admin1, adminX
// With escaping: WHERE username ILIKE '%admin\_%' → matches literal "admin_"
```

### Attack 3: Escape Character Manipulation

```typescript
// Attacker input: "test\%"
// Without escaping backslash first: Unpredictable results
// With proper escaping: WHERE name ILIKE '%test\\%' → matches literal "test\%"
```

## Testing Your Code

### Unit Test Example

```typescript
import { escapeSqlLikePattern } from '@/lib/api';

describe('Search endpoint', () => {
  it('should escape wildcards in search', () => {
    const malicious = 'test%_data';
    const escaped = escapeSqlLikePattern(malicious);

    expect(escaped).toBe('test\\%\\_data');
    expect(escaped).not.toContain('%');
    expect(escaped).not.toContain('_');
  });
});
```

### Integration Test Example

```typescript
it('should not return all records with % input', async () => {
  const response = await fetch('/api/contacts?search=%', {
    headers: { Authorization: `Bearer ${token}` }
  });

  const data = await response.json();

  // Should only return contacts with literal "%" in name
  expect(data.data.every(c => c.name.includes('%'))).toBe(true);
});
```

## Checklist for New Endpoints

- [ ] Import `escapeSqlLikePattern` from `@/lib/api`
- [ ] Escape all user input before using in `.ilike()` or `.like()`
- [ ] Consider using `sanitizeInput()` for additional validation
- [ ] Add input length limits (default: 1000 chars)
- [ ] Test with malicious input: `%`, `_`, `\%`, `\_`
- [ ] Verify error messages don't leak sensitive info
- [ ] Add unit tests for escaping logic

## Code Review Checklist

When reviewing PRs, check for:

```typescript
// 🚨 RED FLAGS
.ilike('field', `%${userInput}%`)           // Direct interpolation
.like('field', `${req.query.search}%`)      // Unescaped input
.replace(/%/g, '\\%')                        // Manual escaping (error-prone)

// ✅ GREEN FLAGS
const escaped = escapeSqlLikePattern(input) // Using utility
const safe = sanitizeInput(input)           // Validation + escaping
.ilike('field', `%${escaped}%`)             // Escaped input
```

## Performance Considerations

The escaping functions are lightweight and fast:

```typescript
// Benchmark results (approximate)
escapeSqlLikePattern(): ~0.001ms per call
isSafeInput():         ~0.002ms per call
sanitizeInput():       ~0.003ms per call
```

No performance concerns for typical API usage.

## Additional Resources

- Full documentation: `/docs/SECURITY_FIXES.md`
- Test suite: `/lib/api/__tests__/sql-sanitization.test.ts`
- OWASP SQL Injection Guide: https://owasp.org/www-community/attacks/SQL_Injection

## Common Mistakes to Avoid

### ❌ Mistake 1: Manual Escaping

```typescript
// DON'T manually escape - you'll miss edge cases
const escaped = input.replace(/%/g, '\\%').replace(/_/g, '\\_');
```

### ❌ Mistake 2: Escaping in Wrong Order

```typescript
// DON'T escape wildcards before backslash
const bad = input
  .replace(/%/g, '\\%')   // This is wrong
  .replace(/\\/g, '\\\\'); // Backslash should be first!
```

### ❌ Mistake 3: Assuming Supabase Client Auto-Escapes

```typescript
// DON'T assume .ilike() escapes wildcards - it doesn't!
// Supabase protects against SQL injection via parameterization
// But it does NOT escape LIKE wildcards
```

### ❌ Mistake 4: Using Regex Instead

```typescript
// DON'T use regex to "sanitize" - it's error-prone
const bad = input.replace(/[%_]/g, '');  // Just removing is not secure
```

## Need Help?

Contact the security team or check the main documentation at `/docs/SECURITY_FIXES.md`

---

**Remember:** Always escape user input in LIKE patterns. No exceptions.
