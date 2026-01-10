/**
 * Secure logging utility to prevent sensitive data exposure
 *
 * This module provides sanitized logging functions that:
 * - Remove sensitive fields (passwords, tokens, API keys)
 * - Limit error message length to prevent information leakage
 * - Only log detailed errors in development or to secure logging services
 * - Sanitize database error messages to prevent schema/constraint exposure
 */

// List of sensitive field names to redact from logs
const SENSITIVE_FIELDS = [
  'password',
  'password_hash',
  'token',
  'access_token',
  'refresh_token',
  'api_key',
  'secret',
  'private_key',
  'authorization',
  'session',
  'cookie',
  'csrf_token',
  'ssn',
  'credit_card',
  'card_number',
  'cvv',
  'pin',
];

// Maximum length for error messages in production logs
const MAX_ERROR_MESSAGE_LENGTH = 200;

/**
 * Sanitizes an object by removing sensitive fields and limiting depth
 */
function sanitizeObject(obj: unknown, depth = 0, maxDepth = 3): unknown {
  // Prevent infinite recursion and excessive logging
  if (depth > maxDepth) {
    return '[Max depth exceeded]';
  }

  // Handle null/undefined
  if (obj == null) {
    return obj;
  }

  // Handle primitive types
  if (typeof obj !== 'object') {
    return obj;
  }

  // Handle arrays
  if (Array.isArray(obj)) {
    return obj.map((item) => sanitizeObject(item, depth + 1, maxDepth));
  }

  // Handle regular objects
  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(obj)) {
    const lowerKey = key.toLowerCase();

    // Check if field is sensitive
    const isSensitive = SENSITIVE_FIELDS.some((field) => lowerKey.includes(field));

    if (isSensitive) {
      sanitized[key] = '[REDACTED]';
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeObject(value, depth + 1, maxDepth);
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized;
}

/**
 * Sanitizes error message to prevent sensitive information leakage
 */
function sanitizeErrorMessage(message: string): string {
  // Truncate long messages in production
  if (process.env.NODE_ENV === 'production' && message.length > MAX_ERROR_MESSAGE_LENGTH) {
    return message.substring(0, MAX_ERROR_MESSAGE_LENGTH) + '... [truncated]';
  }

  // Remove potential SQL injection attempts or queries from error messages
  const sanitized = message
    .replace(/\b(password|token|secret|key)\s*=\s*['"][^'"]*['"]/gi, '$1=[REDACTED]')
    .replace(/\b(password|token|secret|key)\s*:\s*['"][^'"]*['"]/gi, '$1:[REDACTED]');

  return sanitized;
}

/**
 * Sanitizes database error details to prevent schema/constraint exposure
 */
function sanitizeDatabaseError(error: unknown): Record<string, unknown> {
  if (!error || typeof error !== 'object') {
    return { error: 'Database error occurred' };
  }

  const errorObj = error as Record<string, unknown>;

  // In development, show more details (but still sanitized)
  if (process.env.NODE_ENV === 'development') {
    return {
      code: errorObj['code'] || 'unknown',
      message: sanitizeErrorMessage(String(errorObj['message'] || 'Unknown error')),
      // Exclude detailed constraint/table information even in development
      hint: errorObj['hint'] ? '[Database hint available]' : undefined,
    };
  }

  // In production, only log minimal information
  return {
    code: errorObj['code'] || 'unknown',
    timestamp: new Date().toISOString(),
  };
}

/**
 * Secure logger interface
 */
export const secureLogger = {
  /**
   * Log an error with sanitization
   * Server-side only - detailed errors are logged but never sent to client
   */
  error(message: string, error?: unknown, context?: Record<string, unknown>): void {
    const sanitizedError = error ? sanitizeObject(error) : undefined;
    const sanitizedContext = context ? sanitizeObject(context) : undefined;

    // Log to console in all environments (server-side only)
    // In production, this should be piped to a secure logging service (CloudWatch, Datadog, etc.)
    console.error({
      level: 'error',
      message: sanitizeErrorMessage(message),
      error: sanitizedError,
      context: sanitizedContext,
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV,
    });

    // TODO: Send to external logging service in production
    // Example: Datadog, CloudWatch, Sentry, etc.
    // if (process.env.NODE_ENV === 'production') {
    //   sendToLoggingService({ message, error: sanitizedError, context: sanitizedContext });
    // }
  },

  /**
   * Log database errors with extra sanitization
   */
  databaseError(message: string, error: unknown): void {
    const sanitizedDbError = sanitizeDatabaseError(error);

    console.error({
      level: 'error',
      type: 'database',
      message: sanitizeErrorMessage(message),
      error: sanitizedDbError,
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV,
    });

    // TODO: Send to external logging service in production
  },

  /**
   * Log validation errors (usually less sensitive but still sanitized)
   */
  validationError(message: string, errors?: unknown): void {
    console.error({
      level: 'error',
      type: 'validation',
      message: sanitizeErrorMessage(message),
      errors: errors ? sanitizeObject(errors) : undefined,
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV,
    });
  },

  /**
   * Log warning messages
   */
  warn(message: string, context?: Record<string, unknown>): void {
    console.warn({
      level: 'warn',
      message: sanitizeErrorMessage(message),
      context: context ? sanitizeObject(context) : undefined,
      timestamp: new Date().toISOString(),
    });
  },

  /**
   * Log info messages (only in development by default)
   */
  info(message: string, context?: Record<string, unknown>): void {
    if (process.env.NODE_ENV === 'development') {
      console.info({
        level: 'info',
        message,
        context: context ? sanitizeObject(context) : undefined,
        timestamp: new Date().toISOString(),
      });
    }
  },
};

/**
 * Helper to extract safe error details for client responses
 * Never include raw error messages in API responses
 */
export function getSafeErrorContext(error: unknown): Record<string, unknown> | undefined {
  // In production, never send error details to client
  if (process.env.NODE_ENV === 'production') {
    return undefined;
  }

  // In development, provide minimal context for debugging
  if (error && typeof error === 'object') {
    const errorObj = error as Record<string, unknown>;
    return {
      code: errorObj['code'],
      // Never include constraint names, table names, or detailed messages
      type: 'See server logs for details',
    };
  }

  return undefined;
}
