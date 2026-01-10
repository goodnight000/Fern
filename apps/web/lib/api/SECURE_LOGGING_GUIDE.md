# Secure Logging Guide

## Overview
The `secureLogger` utility provides safe, sanitized logging that prevents sensitive data exposure while maintaining useful debugging information for developers.

## Quick Start

```typescript
import { secureLogger } from '@/lib/api/secure-logger';

// Instead of:
console.error('Database error:', error);

// Use:
secureLogger.databaseError('Database error occurred', error);
```

## Available Methods

### `secureLogger.error(message, error?, context?)`
For general application errors with automatic sanitization.

```typescript
try {
  // Some operation
} catch (error) {
  secureLogger.error('Failed to process request', error, {
    userId: user.id,
    operation: 'createGoal'
  });
}
```

### `secureLogger.databaseError(message, error)`
Specialized logging for database errors. Automatically sanitizes schema details.

```typescript
const { error } = await supabase.from('goals').insert(data);
if (error) {
  secureLogger.databaseError('Error creating goal', error);
  return handleSupabaseError(error);
}
```

### `secureLogger.validationError(message, errors?)`
For validation errors (usually less sensitive but still sanitized).

```typescript
if (!isValid) {
  secureLogger.validationError('Validation failed', validationErrors);
}
```

### `secureLogger.warn(message, context?)`
For warning messages that don't indicate errors.

```typescript
if (!parentGoal) {
  secureLogger.warn('Parent goal not found', {
    parentGoalId: body.data.parent_goal_id,
    userId: auth.user.id
  });
}
```

### `secureLogger.info(message, context?)`
For informational logs (development only).

```typescript
secureLogger.info('Processing batch', {
  batchSize: items.length,
  userId: user.id
});
```

## What Gets Sanitized

### Sensitive Fields (Automatically Redacted)
The logger automatically detects and redacts these field names:
- `password`, `password_hash`
- `token`, `access_token`, `refresh_token`
- `api_key`, `secret`, `private_key`
- `authorization`, `session`, `cookie`, `csrf_token`
- `ssn`, `credit_card`, `card_number`, `cvv`, `pin`

### Example
```typescript
// Input
const user = {
  email: 'user@example.com',
  password: 'secret123',
  api_key: 'sk_live_abc123'
};

secureLogger.error('User creation failed', null, { user });

// Logged output
{
  email: 'user@example.com',
  password: '[REDACTED]',
  api_key: '[REDACTED]'
}
```

## Environment-Specific Behavior

### Development
- Full error details (sanitized)
- Stack traces included
- Database hints shown
- Info logs enabled

### Production
- Error messages truncated to 200 characters
- Minimal database error details
- No stack traces in client responses
- Info logs disabled

## Best Practices

### ✅ DO

1. **Use contextual information**
   ```typescript
   secureLogger.error('Operation failed', error, {
     userId: user.id,
     goalId: goal.id,
     operation: 'update'
   });
   ```

2. **Log before returning errors**
   ```typescript
   if (error) {
     secureLogger.databaseError('Error creating contact', error);
     return handleSupabaseError(error);
   }
   ```

3. **Use appropriate log levels**
   ```typescript
   // Use .error() for actual errors
   secureLogger.error('Failed to send email', error);

   // Use .warn() for unexpected but handled situations
   secureLogger.warn('Parent goal not found', { parentGoalId });

   // Use .info() for debugging information
   secureLogger.info('Processing request', { userId });
   ```

### ❌ DON'T

1. **Don't use console.log/error directly**
   ```typescript
   // ❌ Bad
   console.error('Error:', error);

   // ✅ Good
   secureLogger.error('Error occurred', error);
   ```

2. **Don't log sensitive data in messages**
   ```typescript
   // ❌ Bad
   secureLogger.error(`Password check failed for ${password}`);

   // ✅ Good
   secureLogger.error('Password check failed');
   ```

3. **Don't include raw user input without context**
   ```typescript
   // ❌ Bad
   secureLogger.error('Error', null, { input: userInput });

   // ✅ Good
   secureLogger.error('Validation failed', null, {
     inputLength: userInput.length,
     inputType: typeof userInput
   });
   ```

## Common Patterns

### Database Operations
```typescript
const { data, error } = await supabase
  .from('table')
  .insert(values);

if (error) {
  secureLogger.databaseError('Error inserting record', error);
  return handleSupabaseError(error);
}
```

### Validation Failures
```typescript
if (validationError || !resource) {
  secureLogger.info('Resource not found', {
    resourceId: id,
    userId: auth.user.id
  });
  return notFound('Resource');
}
```

### External API Calls
```typescript
try {
  const response = await externalAPI.call();
} catch (error) {
  secureLogger.error('External API call failed', error, {
    endpoint: 'https://api.example.com/endpoint',
    userId: user.id
  });
  return internalError('External service unavailable');
}
```

### Partial Failures
```typescript
if (updateError) {
  secureLogger.error('Failed to update contact after interaction', updateError, {
    contactId: idResult.id,
    userId: auth.user.id
  });
  return successResponse({
    ...interaction,
    warning: 'Interaction created but contact update failed'
  });
}
```

## Integration with External Logging Services

When ready to integrate with external logging services, update the TODO sections in `secure-logger.ts`:

```typescript
// Example: Datadog integration
if (process.env.NODE_ENV === 'production') {
  datadogLogger.log({
    level: 'error',
    message: sanitizedMessage,
    error: sanitizedError,
    context: sanitizedContext,
    timestamp: new Date().toISOString(),
    service: 'fern-api',
    environment: process.env.NODE_ENV
  });
}
```

## Debugging Tips

### View Full Logs in Development
Set `NODE_ENV=development` to see full error details:
```bash
NODE_ENV=development npm run dev
```

### Test Sanitization
Create a test script to verify sensitive data is redacted:
```typescript
const testData = {
  user: {
    email: 'test@example.com',
    password: 'should-be-redacted',
    token: 'should-be-redacted',
    name: 'John Doe'
  }
};

secureLogger.info('Test log', testData);
// Verify password and token are [REDACTED] in output
```

## Security Considerations

1. **Never disable sanitization** - Always use the secure logger for production code
2. **Review logs regularly** - Check that no sensitive data is being logged
3. **Rotate logs** - Implement log rotation and secure deletion policies
4. **Access control** - Restrict access to production logs
5. **Monitor for patterns** - Set up alerts for unusual error patterns

## Support

For questions or issues with the secure logger:
1. Review this guide
2. Check the source code comments in `secure-logger.ts`
3. Review the security fix summary in `/SECURITY_FIX_SUMMARY.md`

## Version
1.0.0 - Initial implementation (2026-01-10)
