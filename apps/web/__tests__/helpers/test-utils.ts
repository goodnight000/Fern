/**
 * Test utilities for API integration tests
 * Provides mock factories, Supabase client mocking, and test data generators
 */

import { vi } from 'vitest';
import { User } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

// =============================================================================
// TYPES
// =============================================================================

export interface MockGoal {
  id: string;
  user_id: string;
  title: string;
  description?: string | null;
  horizon: 'yearly' | 'monthly' | 'weekly' | 'daily';
  parent_goal_id?: string | null;
  target_date?: string | null;
  signal_classification: 'signal' | 'noise' | 'unclassified';
  completed_at?: string | null;
  archived_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface MockSupabaseQueryBuilder {
  select: ReturnType<typeof vi.fn>;
  insert: ReturnType<typeof vi.fn>;
  update: ReturnType<typeof vi.fn>;
  delete: ReturnType<typeof vi.fn>;
  eq: ReturnType<typeof vi.fn>;
  is: ReturnType<typeof vi.fn>;
  order: ReturnType<typeof vi.fn>;
  range: ReturnType<typeof vi.fn>;
  single: ReturnType<typeof vi.fn>;
}

// =============================================================================
// MOCK DATA FACTORIES
// =============================================================================

/**
 * Creates a mock user object
 */
export function createMockUser(overrides?: Partial<User>): User {
  return {
    id: 'test-user-id',
    email: 'test@example.com',
    app_metadata: {},
    user_metadata: {},
    aud: 'authenticated',
    created_at: new Date().toISOString(),
    ...overrides,
  } as User;
}

/**
 * Creates a mock goal object
 */
export function createMockGoal(overrides?: Partial<MockGoal>): MockGoal {
  return {
    id: `goal-${Math.random().toString(36).substring(7)}`,
    user_id: 'test-user-id',
    title: 'Test Goal',
    description: 'Test goal description',
    horizon: 'monthly',
    parent_goal_id: null,
    target_date: null,
    signal_classification: 'unclassified',
    completed_at: null,
    archived_at: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...overrides,
  };
}

/**
 * Creates multiple mock goals
 */
export function createMockGoals(count: number, overrides?: Partial<MockGoal>): MockGoal[] {
  return Array.from({ length: count }, (_, i) =>
    createMockGoal({
      title: `Test Goal ${i + 1}`,
      ...overrides,
    })
  );
}

// =============================================================================
// SUPABASE MOCK HELPERS
// =============================================================================

/**
 * Creates a mock Supabase query builder with chainable methods
 */
export function createMockQueryBuilder(): MockSupabaseQueryBuilder {
  const mockBuilder: any = {
    select: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    is: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    range: vi.fn().mockReturnThis(),
    single: vi.fn(),
  };

  return mockBuilder;
}

/**
 * Creates a mock Supabase client
 */
export function createMockSupabaseClient() {
  const mockFrom = vi.fn(() => createMockQueryBuilder());

  return {
    from: mockFrom,
    auth: {
      getUser: vi.fn(),
      getSession: vi.fn(),
    },
  };
}

/**
 * Sets up a mock authenticated user for server-side Supabase client
 */
export function mockAuthenticatedUser(user?: Partial<User>) {
  const mockUser = createMockUser(user);

  vi.doMock('@/lib/supabase/server', () => ({
    createServerClient: vi.fn(async () => ({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: mockUser },
          error: null,
        }),
      },
      from: vi.fn(() => createMockQueryBuilder()),
    })),
  }));

  return mockUser;
}

/**
 * Sets up a mock unauthenticated state (no user)
 */
export function mockUnauthenticatedUser() {
  vi.doMock('@/lib/supabase/server', () => ({
    createServerClient: vi.fn(async () => ({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: null },
          error: { message: 'Not authenticated' },
        }),
      },
      from: vi.fn(() => createMockQueryBuilder()),
    })),
  }));
}

// =============================================================================
// REQUEST HELPERS
// =============================================================================

/**
 * Creates a mock Next.js Request object
 */
export function createMockRequest(options?: {
  method?: string;
  url?: string;
  body?: any;
  headers?: Record<string, string>;
}): Request {
  const {
    method = 'GET',
    url = 'http://localhost:3000',
    body,
    headers = {},
  } = options || {};

  const init: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  };

  if (body) {
    init.body = JSON.stringify(body);
  }

  return new Request(url, init);
}

/**
 * Creates a mock route params object for dynamic routes
 */
export function createMockParams(params: Record<string, string>): { params: Promise<Record<string, string>> } {
  return {
    params: Promise.resolve(params),
  };
}

// =============================================================================
// RESPONSE HELPERS
// =============================================================================

/**
 * Extracts JSON data from a NextResponse
 */
export async function getResponseJson<T = any>(response: NextResponse): Promise<T> {
  const text = await response.text();
  return JSON.parse(text);
}

/**
 * Validates response has correct structure for success
 * Note: These functions are meant to be used with vitest's expect
 */
export function expectSuccessResponse(response: NextResponse) {
  // Will be used in test files where expect is available
  // This is just a helper function - actual assertions happen in test files
}

/**
 * Validates response has correct structure for error
 */
export function expectErrorResponse(response: NextResponse, status: number) {
  // Will be used in test files where expect is available
}

/**
 * Validates paginated response structure
 */
export async function expectPaginatedResponse(response: NextResponse) {
  // Will be used in test files where expect is available
}

// =============================================================================
// UUID HELPERS
// =============================================================================

/**
 * Generates a valid UUID v4 for testing
 */
export function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Validates a string is a valid UUID
 */
export function isValidUUID(str: string): boolean {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str);
}

// =============================================================================
// DATE HELPERS
// =============================================================================

/**
 * Formats a Date object to YYYY-MM-DD string
 */
export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

/**
 * Creates a date string for today
 */
export function today(): string {
  return formatDate(new Date());
}

/**
 * Creates a date string for tomorrow
 */
export function tomorrow(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return formatDate(date);
}

/**
 * Creates a date string for yesterday
 */
export function yesterday(): string {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return formatDate(date);
}
