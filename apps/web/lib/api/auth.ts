import { createServerClient } from '@/lib/supabase/server';
import { User } from '@supabase/supabase-js';
import { unauthorized } from './response';
import { NextResponse } from 'next/server';

// Type for authenticated handler
export type AuthenticatedHandler<T = unknown> = (
  user: User,
  ...args: unknown[]
) => Promise<NextResponse<T>>;

// Get authenticated user or throw
export async function getAuthenticatedUser(): Promise<User | null> {
  const supabase = await createServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  return user;
}

// Require authenticated user - returns user or error response
export async function requireAuth(): Promise<{ user: User } | { error: NextResponse }> {
  const user = await getAuthenticatedUser();

  if (!user) {
    return { error: unauthorized() };
  }

  return { user };
}

// Higher-order function to wrap route handlers with auth
export function withAuth<T>(
  handler: (user: User, request: Request) => Promise<NextResponse<T>>
): (request: Request) => Promise<NextResponse<T>> {
  return async (request: Request) => {
    const result = await requireAuth();

    if ('error' in result) {
      return result.error as NextResponse<T>;
    }

    return handler(result.user, request);
  };
}
