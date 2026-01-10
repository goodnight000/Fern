'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect, type FormEvent } from 'react';
import { createBrowserClient } from '@/lib/supabase/client';
import { GoogleIcon, AppleIcon } from '@/components/icons';
import { OAuthButton } from '@/components/auth';

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isOAuthLoading, setIsOAuthLoading] = useState<'google' | 'apple' | null>(null);

  // Check for OAuth errors in URL params
  useEffect(() => {
    const errorParam = searchParams.get('error');
    const errorDescription = searchParams.get('error_description');
    if (errorParam) {
      setError(errorDescription ?? 'Authentication failed. Please try again.');
    }
  }, [searchParams]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const supabase = createBrowserClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        throw signInError;
      }

      // Get redirect URL from search params or default to home
      const redirectTo = searchParams.get('redirect') ?? '/';
      router.push(redirectTo);
      router.refresh();
    } catch (err) {
      if (err instanceof Error) {
        // Map error messages to user-friendly messages
        if (err.message.includes('placeholder values') || err.message.includes('Missing Supabase')) {
          setError('Supabase is not configured. Please update .env.local with your Supabase credentials.');
        } else if (err.message.includes('Invalid login credentials')) {
          setError('Invalid email or password. Please try again.');
        } else if (err.message.includes('Email not confirmed')) {
          setError('Please verify your email before signing in.');
        } else if (err.message.includes('Failed to fetch') || err.message.includes('fetch')) {
          setError('Unable to connect to authentication service. Check your Supabase configuration in .env.local');
        } else {
          setError(err.message);
        }
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  }

  async function handleOAuthLogin(provider: 'google' | 'apple') {
    setIsOAuthLoading(provider);
    setError(null);

    try {
      const supabase = createBrowserClient();
      const redirectTo = searchParams.get('redirect') ?? '/';

      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(redirectTo)}`,
        },
      });

      if (oauthError) {
        throw oauthError;
      }
      // OAuth will redirect to provider, no need to handle success here
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OAuth authentication failed');
      setIsOAuthLoading(null);
    }
  }

  const isDisabled = isLoading || isOAuthLoading !== null;

  return (
    <div>
      {/* Heading */}
      <h2 className="text-2xl font-semibold tracking-tight mb-8 text-text-primary">
        Welcome back
      </h2>

      {/* Error message */}
      {error && (
        <div
          role="alert"
          aria-live="polite"
          className="mb-6 rounded-lg px-4 py-3 text-sm bg-error-bg border border-error-border text-error-text"
        >
          {error}
        </div>
      )}

      {/* OAuth buttons */}
      <div className="space-y-3 mb-6">
        <OAuthButton
          provider="google"
          onClick={() => handleOAuthLogin('google')}
          isLoading={isOAuthLoading === 'google'}
          disabled={isDisabled}
          icon={<GoogleIcon size={20} />}
        >
          Continue with Google
        </OAuthButton>

        <OAuthButton
          provider="apple"
          onClick={() => handleOAuthLogin('apple')}
          isLoading={isOAuthLoading === 'apple'}
          disabled={isDisabled}
          icon={<AppleIcon size={20} />}
        >
          Continue with Apple
        </OAuthButton>
      </div>

      {/* Divider */}
      <div className="relative mb-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border-default" />
        </div>
        <div className="relative flex justify-center">
          <span className="px-3 text-xs uppercase tracking-wider bg-bg-elevated text-text-muted">
            or
          </span>
        </div>
      </div>

      {/* Email/Password form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-medium text-text-secondary"
          >
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="fern-input"
            placeholder="you@example.com"
            required
            autoComplete="email"
            disabled={isDisabled}
            aria-describedby={error ? 'login-error' : undefined}
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-text-secondary"
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs text-text-muted hover:text-accent-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary rounded"
            >
              Forgot password?
            </Link>
          </div>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="fern-input"
            placeholder="Enter your password"
            required
            autoComplete="current-password"
            disabled={isDisabled}
          />
        </div>

        <button
          type="submit"
          className="fern-button w-full h-12 mt-2"
          disabled={isDisabled}
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <span
                className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"
                aria-hidden="true"
              />
              Signing in...
            </span>
          ) : (
            'Continue with Email'
          )}
        </button>
      </form>

      {/* Sign up link */}
      <div className="mt-8 text-center text-sm text-text-muted">
        Don&apos;t have an account?{' '}
        <Link
          href="/signup"
          className="font-medium text-accent-primary hover:text-accent-primary-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary rounded"
        >
          Request access
        </Link>
      </div>
    </div>
  );
}
