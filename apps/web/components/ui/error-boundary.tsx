'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { AlertCircle, RefreshCw } from 'lucide-react';

/**
 * Props for the ErrorBoundary component
 */
interface ErrorBoundaryProps {
  /** The content to render when there's no error */
  children: React.ReactNode;
  /** Optional custom fallback UI to show when an error occurs */
  fallback?: React.ReactNode;
  /** Optional callback when an error is caught */
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
  /** Optional class name for the error container */
  className?: string;
}

/**
 * State for the ErrorBoundary component
 */
interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

/**
 * Default fallback UI component shown when an error occurs
 */
function DefaultErrorFallback({
  error,
  onReset,
  className,
}: {
  error: Error | null;
  onReset: () => void;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center py-16 text-center',
        className
      )}
    >
      {/* Error icon */}
      <div
        className={cn(
          'w-16 h-16 mb-6 rounded-full',
          'flex items-center justify-center',
          'bg-destructive/10'
        )}
      >
        <AlertCircle
          className="w-8 h-8 text-destructive"
          aria-hidden="true"
        />
      </div>

      {/* Error message */}
      <h2 className="text-lg font-medium text-text-primary mb-2">
        Something went wrong
      </h2>
      <p className="text-sm text-text-secondary mb-2 max-w-md">
        We encountered an unexpected error. Please try again, or contact support
        if the problem persists.
      </p>

      {/* Error details (development only or generic message) */}
      {error && (
        <p className="text-xs text-text-muted mb-6 max-w-md font-mono bg-surface-secondary px-3 py-2 rounded">
          {error.message || 'An unknown error occurred'}
        </p>
      )}

      {/* Try again button */}
      <Button
        onClick={onReset}
        variant="outline"
        className={cn(
          'inline-flex items-center gap-2',
          'border-border-default',
          'text-text-primary hover:text-text-primary',
          'hover:bg-bg-subtle'
        )}
      >
        <RefreshCw className="h-4 w-4" aria-hidden="true" />
        Try Again
      </Button>
    </div>
  );
}

/**
 * ErrorBoundary Component
 *
 * A React error boundary that catches JavaScript errors anywhere in its child
 * component tree, logs those errors, and displays a fallback UI instead of
 * the component tree that crashed.
 *
 * Features:
 * - Catches errors during rendering, in lifecycle methods, and in constructors
 * - Displays a friendly error message with retry option
 * - Logs errors to console (can be extended to log to external service)
 * - Supports custom fallback UI via the fallback prop
 * - Supports custom error callback via the onError prop
 *
 * @example
 * ```tsx
 * <ErrorBoundary>
 *   <MyComponent />
 * </ErrorBoundary>
 *
 * // With custom fallback
 * <ErrorBoundary fallback={<CustomErrorUI />}>
 *   <MyComponent />
 * </ErrorBoundary>
 *
 * // With error callback
 * <ErrorBoundary onError={(error, info) => logToService(error, info)}>
 *   <MyComponent />
 * </ErrorBoundary>
 * ```
 */
export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    // Update state so the next render will show the fallback UI
    return { hasError: true, error };
  }

  override componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    // Log the error to console
    console.error('ErrorBoundary caught an error:', error);
    console.error('Component stack:', errorInfo.componentStack);

    // Call optional error callback
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  handleReset = (): void => {
    this.setState({ hasError: false, error: null });
  };

  override render(): React.ReactNode {
    if (this.state.hasError) {
      // Render custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Render default fallback UI
      return (
        <DefaultErrorFallback
          error={this.state.error}
          onReset={this.handleReset}
          {...(this.props.className && { className: this.props.className })}
        />
      );
    }

    return this.props.children;
  }
}

/**
 * Hook to create a reset key for ErrorBoundary
 * When the key changes, the ErrorBoundary will reset its state
 *
 * @example
 * ```tsx
 * const { resetKey, resetErrorBoundary } = useErrorBoundaryReset();
 *
 * return (
 *   <ErrorBoundary key={resetKey}>
 *     <MyComponent />
 *   </ErrorBoundary>
 * );
 * ```
 */
export function useErrorBoundaryReset(): {
  resetKey: number;
  resetErrorBoundary: () => void;
} {
  const [resetKey, setResetKey] = React.useState(0);

  const resetErrorBoundary = React.useCallback(() => {
    setResetKey((prev) => prev + 1);
  }, []);

  return { resetKey, resetErrorBoundary };
}
