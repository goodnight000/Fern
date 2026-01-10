'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

interface OAuthButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  provider: 'google' | 'apple';
  isLoading?: boolean;
  icon: React.ReactNode;
  children: React.ReactNode;
}

export function OAuthButton({
  provider,
  isLoading,
  icon,
  children,
  className,
  disabled,
  ...props
}: OAuthButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled || isLoading}
      className={cn(
        'w-full flex items-center justify-center gap-3 h-12 rounded-lg',
        'text-base font-medium transition-all duration-150',
        'bg-surface-primary border border-border-default text-text-primary',
        'hover:bg-surface-interactive hover:border-border-interactive',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary',
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-surface-primary disabled:hover:border-border-default',
        className
      )}
      aria-busy={isLoading}
      {...props}
    >
      {isLoading ? (
        <span
          className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"
          aria-label={`Signing in with ${provider}`}
        />
      ) : (
        <>
          {icon}
          {children}
        </>
      )}
    </button>
  );
}
