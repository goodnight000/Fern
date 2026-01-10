/**
 * Error Tracking Utility
 *
 * Provides consistent error logging across the application with context.
 * This module can be extended to integrate with external error tracking
 * services like Sentry, LogRocket, or DataDog in the future.
 */

/**
 * Error context that provides additional information about where and why
 * an error occurred.
 */
export interface ErrorContext {
  /** The operation that was being performed when the error occurred */
  operation: string;
  /** The component or hook where the error originated */
  source: string;
  /** Additional metadata relevant to the error */
  metadata?: Record<string, unknown>;
  /** User ID if available (for authenticated operations) */
  userId?: string;
}

/**
 * Severity levels for error tracking
 */
export type ErrorSeverity = 'info' | 'warning' | 'error' | 'critical';

/**
 * Logs an error with context to the console and can be extended
 * to send to external error tracking services.
 *
 * @param error - The error object or message
 * @param context - Additional context about the error
 * @param severity - The severity level of the error
 *
 * @example
 * ```ts
 * try {
 *   await fetchTasks();
 * } catch (error) {
 *   trackError(error, {
 *     operation: 'fetchTasks',
 *     source: 'use-tasks',
 *     metadata: { filters: { status: 'pending' } }
 *   });
 *   throw error;
 * }
 * ```
 */
export function trackError(
  error: unknown,
  context: ErrorContext,
  severity: ErrorSeverity = 'error'
): void {
  const errorMessage = error instanceof Error ? error.message : String(error);
  const errorStack = error instanceof Error ? error.stack : undefined;

  const logPayload = {
    timestamp: new Date().toISOString(),
    severity,
    message: errorMessage,
    ...context,
    ...(errorStack && { stack: errorStack }),
  };

  // Log to console with appropriate level
  switch (severity) {
    case 'info':
      console.info('[Error Tracking]', logPayload);
      break;
    case 'warning':
      console.warn('[Error Tracking]', logPayload);
      break;
    case 'critical':
      console.error('[Error Tracking - CRITICAL]', logPayload);
      break;
    case 'error':
    default:
      console.error('[Error Tracking]', logPayload);
      break;
  }

  // TODO: Integrate with external error tracking service
  // Example Sentry integration:
  // if (typeof window !== 'undefined' && window.Sentry) {
  //   window.Sentry.withScope((scope) => {
  //     scope.setTag('operation', context.operation);
  //     scope.setTag('source', context.source);
  //     scope.setExtra('metadata', context.metadata);
  //     scope.setLevel(severity);
  //     if (error instanceof Error) {
  //       window.Sentry.captureException(error);
  //     } else {
  //       window.Sentry.captureMessage(errorMessage);
  //     }
  //   });
  // }
}

/**
 * Creates a scoped error tracker for a specific source (e.g., a hook or component).
 * This reduces boilerplate by pre-filling the source field.
 *
 * @param source - The source identifier (e.g., 'use-tasks', 'use-goals')
 * @returns A function that tracks errors with the pre-filled source
 *
 * @example
 * ```ts
 * const logError = createErrorTracker('use-tasks');
 *
 * // Later in the code
 * logError(error, { operation: 'fetchTasks' });
 * ```
 */
export function createErrorTracker(source: string) {
  return (
    error: unknown,
    context: Omit<ErrorContext, 'source'>,
    severity?: ErrorSeverity
  ): void => {
    trackError(error, { ...context, source }, severity);
  };
}

/**
 * Wraps an async function with error tracking.
 * Useful for wrapping API calls to automatically track errors.
 *
 * @param fn - The async function to wrap
 * @param context - The error context to use if an error occurs
 * @returns The wrapped function that tracks errors
 *
 * @example
 * ```ts
 * const fetchTasksWithTracking = withErrorTracking(
 *   fetchTasks,
 *   { operation: 'fetchTasks', source: 'use-tasks' }
 * );
 * ```
 */
export function withErrorTracking<T extends (...args: unknown[]) => Promise<unknown>>(
  fn: T,
  context: ErrorContext
): T {
  return (async (...args: Parameters<T>) => {
    try {
      return await fn(...args);
    } catch (error) {
      trackError(error, {
        ...context,
        metadata: {
          ...context.metadata,
          args,
        },
      });
      throw error;
    }
  }) as T;
}
