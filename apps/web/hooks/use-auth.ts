import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createBrowserClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo } from 'react';

/**
 * User type representing the current authenticated user
 */
export interface AuthUser {
  id: string;
  email: string | null;
  name: string | null;
  image: string | null;
}

/**
 * Query key for auth-related queries
 */
export const authQueryKey = ['auth', 'session'] as const;

/**
 * Fetches the current user session from Supabase
 */
async function fetchCurrentUser(): Promise<AuthUser | null> {
  const supabase = createBrowserClient();

  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  // Extract user metadata for name and avatar
  const metadata = user.user_metadata || {};

  return {
    id: user.id,
    email: user.email ?? null,
    name: metadata['full_name'] || metadata['name'] || null,
    image: metadata['avatar_url'] || metadata['picture'] || null,
  };
}

/**
 * Logs out the current user via the API
 */
async function logoutUser(): Promise<void> {
  const response = await fetch('/api/auth/logout', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || 'Failed to sign out');
  }
}

/**
 * useAuth Hook
 *
 * Provides authentication state and actions for the application.
 * Uses React Query for caching and automatic background updates.
 *
 * Features:
 * - Fetches and caches current user session
 * - Provides logout functionality with loading state
 * - Automatically redirects to login on logout
 * - Handles error states gracefully
 *
 * @example
 * ```tsx
 * function UserProfile() {
 *   const { user, isLoading, logout, isLoggingOut } = useAuth();
 *
 *   if (isLoading) return <Skeleton />;
 *   if (!user) return <LoginPrompt />;
 *
 *   return (
 *     <div>
 *       <p>Welcome, {user.name}</p>
 *       <button onClick={logout} disabled={isLoggingOut}>
 *         {isLoggingOut ? 'Signing out...' : 'Sign out'}
 *       </button>
 *     </div>
 *   );
 * }
 * ```
 */
export function useAuth() {
  const router = useRouter();
  const queryClient = useQueryClient();

  // Query for current user session
  const {
    data: user,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: authQueryKey,
    queryFn: fetchCurrentUser,
    staleTime: 5 * 60 * 1000, // Consider fresh for 5 minutes
    gcTime: 30 * 60 * 1000, // Keep in cache for 30 minutes
    refetchOnWindowFocus: true, // Re-check session when window gains focus
    retry: 1, // Only retry once for auth
  });

  // Mutation for logout
  const logoutMutation = useMutation({
    mutationFn: logoutUser,
    onSuccess: () => {
      // Clear all cached data on logout
      queryClient.clear();
      // Redirect to login page
      router.push('/login');
    },
    onError: (error) => {
      console.error('Logout failed:', error);
      // Even if logout fails on server, clear local state and redirect
      queryClient.clear();
      router.push('/login');
    },
  });

  // Memoized logout function
  const logout = useCallback(() => {
    logoutMutation.mutate();
  }, [logoutMutation]);

  // Compute user initials from name or email
  const userInitials = useMemo(() => {
    if (!user) return '';

    if (user.name) {
      const names = user.name.split(' ').filter(Boolean);
      if (names.length >= 2) {
        const first = names[0]?.[0] ?? '';
        const last = names[names.length - 1]?.[0] ?? '';
        return `${first}${last}`.toUpperCase();
      }
      return names[0]?.[0]?.toUpperCase() ?? '';
    }

    if (user.email) {
      return user.email[0]?.toUpperCase() ?? 'U';
    }

    return 'U';
  }, [user]);

  // Compute display name (truncated if necessary)
  const displayName = useMemo(() => {
    if (!user) return '';
    return user.name || user.email?.split('@')[0] || 'User';
  }, [user]);

  return {
    // User data
    user,
    userInitials,
    displayName,

    // Loading states
    isLoading,
    isLoggingOut: logoutMutation.isPending,

    // Error state
    error: error as Error | null,
    logoutError: logoutMutation.error as Error | null,

    // Actions
    logout,
    refetch,

    // Auth status helpers
    isAuthenticated: !!user && !isLoading,
  };
}

/**
 * useRequireAuth Hook
 *
 * Similar to useAuth but redirects to login if not authenticated.
 * Use this for protected pages that require authentication.
 *
 * @param redirectTo - The path to redirect to after login (defaults to current path)
 */
export function useRequireAuth(redirectTo?: string) {
  const auth = useAuth();
  const router = useRouter();

  // Redirect to login if not authenticated and not loading
  if (!auth.isLoading && !auth.user) {
    const loginPath = redirectTo
      ? `/login?next=${encodeURIComponent(redirectTo)}`
      : '/login';
    router.push(loginPath);
  }

  return auth;
}

export type { AuthUser as User };
