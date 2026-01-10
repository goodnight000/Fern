'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { createBrowserClient } from '@/lib/supabase/client';
import { GoogleIcon, AppleIcon } from '@/components/icons';
import { OAuthButton } from '@/components/auth';

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isOAuthLoading, setIsOAuthLoading] = useState<'google' | 'apple' | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Client-side validation
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    // Check for password strength
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);

    if (!hasUppercase || !hasLowercase || !hasNumber) {
      setError('Password must contain uppercase, lowercase, and a number');
      return;
    }

    setIsLoading(true);

    try {
      const supabase = createBrowserClient();
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (signUpError) {
        throw signUpError;
      }

      // Show success message - Supabase sends confirmation email
      setSuccess('Check your email for a confirmation link to complete your registration.');
      setEmail('');
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      if (err instanceof Error) {
        if (err.message.includes('already registered')) {
          setError('An account with this email already exists. Please sign in instead.');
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
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (oauthError) {
        throw oauthError;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OAuth authentication failed');
      setIsOAuthLoading(null);
    }
  }

  const isDisabled = isLoading || isOAuthLoading !== null;

  return (
    <div>
      {/* Heading */}
      <h2 className="text-2xl font-semibold tracking-tight mb-2 text-text-primary">
        Begin here
      </h2>
      <p className="text-sm mb-8 text-text-muted">
        Create your account to get started
      </p>

      {/* Success message */}
      {success && (
        <div
          role="status"
          aria-live="polite"
          className="mb-6 rounded-lg px-4 py-3 text-sm bg-success-bg border border-success-border text-success-text"
        >
          {success}
        </div>
      )}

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
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-2 block text-sm font-medium text-text-secondary"
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="fern-input"
            placeholder="At least 8 characters"
            required
            autoComplete="new-password"
            disabled={isDisabled}
            aria-describedby="password-requirements"
          />
          <p id="password-requirements" className="mt-1 text-xs text-text-muted">
            Must contain uppercase, lowercase, and a number
          </p>
        </div>

        <div>
          <label
            htmlFor="confirmPassword"
            className="mb-2 block text-sm font-medium text-text-secondary"
          >
            Confirm password
          </label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="fern-input"
            placeholder="Confirm your password"
            required
            autoComplete="new-password"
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
              Creating account...
            </span>
          ) : (
            'Create account'
          )}
        </button>
      </form>

      {/* Sign in link */}
      <div className="mt-8 text-center text-sm text-text-muted">
        Already have an account?{' '}
        <Link
          href="/login"
          className="font-medium text-accent-primary hover:text-accent-primary-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary rounded"
        >
          Sign in
        </Link>
      </div>

      {/* Terms */}
      <p className="mt-6 text-center text-xs text-text-muted">
        By creating an account, you agree to our{' '}
        <Link href="/terms" className="underline hover:text-text-secondary transition-colors">
          Terms of Service
        </Link>{' '}
        and{' '}
        <Link href="/privacy" className="underline hover:text-text-secondary transition-colors">
          Privacy Policy
        </Link>
      </p>
    </div>
  );
}
