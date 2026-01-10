'use client';

import { type ReactNode, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@/components/theme-provider';

interface ProvidersProps {
  children: ReactNode;
}

/**
 * Creates a QueryClient with optimized defaults for a productivity app.
 *
 * Configuration rationale:
 * - staleTime: 2 minutes - Data remains fresh for 2 min before background refetch
 * - gcTime (cacheTime): 10 minutes - Cached data persists for 10 min after becoming unused
 * - refetchOnWindowFocus: true - Ensures data freshness when users return to the app
 * - refetchOnReconnect: true - Syncs data when network reconnects
 * - retry: 2 - Retry failed requests twice before showing error
 * - retryDelay: exponential backoff starting at 1s, max 30s
 */
function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Data is considered fresh for 2 minutes
        staleTime: 2 * 60 * 1000,
        // Cache persists for 10 minutes after component unmounts
        gcTime: 10 * 60 * 1000,
        // Refetch when window regains focus (important for productivity apps)
        refetchOnWindowFocus: true,
        // Refetch when network reconnects
        refetchOnReconnect: true,
        // Retry failed requests twice with exponential backoff
        retry: 2,
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
        // Don't refetch on mount if data is fresh
        refetchOnMount: true,
      },
      mutations: {
        // Retry mutations once (mutations are more sensitive to retries)
        retry: 1,
        retryDelay: 1000,
        // Called on every mutation error
        onError: (error) => {
          console.error('Mutation error:', error);
        },
      },
    },
  });
}

// Global query client for SSR scenarios
let browserQueryClient: QueryClient | undefined = undefined;

function getQueryClient(): QueryClient {
  if (typeof window === 'undefined') {
    // Server: always make a new query client
    return makeQueryClient();
  } else {
    // Browser: make a new query client if we don't already have one
    // This is important for React's Suspense boundary during rehydration
    if (!browserQueryClient) {
      browserQueryClient = makeQueryClient();
    }
    return browserQueryClient;
  }
}

/**
 * Client-side providers wrapper
 * Wraps children with React Query provider and any other client-side providers
 */
export function Providers({ children }: ProvidersProps) {
  // Use useState to ensure QueryClient is created once per component lifecycle
  // This prevents issues with React 18's strict mode double mounting
  const [queryClient] = useState(getQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="dark">
        {children}
      </ThemeProvider>
    </QueryClientProvider>
  );
}

/**
 * Query keys factory for type-safe, consistent query key management
 * Use these keys throughout the application to ensure proper cache invalidation
 */
export const queryKeys = {
  // Tasks
  tasks: {
    all: ['tasks'] as const,
    lists: () => [...queryKeys.tasks.all, 'list'] as const,
    list: (filters?: Record<string, unknown>) =>
      filters
        ? [...queryKeys.tasks.lists(), filters] as const
        : [...queryKeys.tasks.lists()] as const,
    details: () => [...queryKeys.tasks.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.tasks.details(), id] as const,
    today: () => [...queryKeys.tasks.all, 'today'] as const,
  },

  // Goals
  goals: {
    all: ['goals'] as const,
    lists: () => [...queryKeys.goals.all, 'list'] as const,
    list: (filters?: Record<string, unknown>) =>
      filters
        ? [...queryKeys.goals.lists(), filters] as const
        : [...queryKeys.goals.lists()] as const,
    details: () => [...queryKeys.goals.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.goals.details(), id] as const,
    hierarchy: (id: string) => [...queryKeys.goals.detail(id), 'hierarchy'] as const,
  },

  // Daily Plans
  dailyPlans: {
    all: ['daily-plans'] as const,
    lists: () => [...queryKeys.dailyPlans.all, 'list'] as const,
    list: (filters?: Record<string, unknown>) =>
      filters
        ? [...queryKeys.dailyPlans.lists(), filters] as const
        : [...queryKeys.dailyPlans.lists()] as const,
    details: () => [...queryKeys.dailyPlans.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.dailyPlans.details(), id] as const,
    byDate: (date: string) => [...queryKeys.dailyPlans.all, 'date', date] as const,
  },

  // Contacts
  contacts: {
    all: ['contacts'] as const,
    lists: () => [...queryKeys.contacts.all, 'list'] as const,
    list: (filters?: Record<string, unknown>) =>
      filters
        ? [...queryKeys.contacts.lists(), filters] as const
        : [...queryKeys.contacts.lists()] as const,
    details: () => [...queryKeys.contacts.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.contacts.details(), id] as const,
  },

  // Chat
  chat: {
    all: ['chat'] as const,
    messages: () => [...queryKeys.chat.all, 'messages'] as const,
  },

  // User Profile
  profile: {
    all: ['profile'] as const,
  },

  // Auth / Session
  auth: {
    all: ['auth'] as const,
    session: () => [...queryKeys.auth.all, 'session'] as const,
  },
} as const;
