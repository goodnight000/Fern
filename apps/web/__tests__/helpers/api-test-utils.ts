import { vi } from 'vitest';

/**
 * Creates a properly chained Supabase query mock
 * Returns a builder that supports method chaining
 */
export function createSupabaseQueryMock() {
  const mock = {
    from: vi.fn(),
    select: vi.fn(),
    insert: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    eq: vi.fn(),
    is: vi.fn(),
    order: vi.fn(),
    single: vi.fn(),
    maybeSingle: vi.fn(),
    limit: vi.fn(),
    gte: vi.fn(),
    lte: vi.fn(),
    gt: vi.fn(),
    lt: vi.fn(),
    like: vi.fn(),
    ilike: vi.fn(),
    in: vi.fn(),
    contains: vi.fn(),
    filter: vi.fn(),
  };

  // Make all methods return the mock for chaining
  Object.keys(mock).forEach((key) => {
    if (key !== 'from') {
      mock[key as keyof typeof mock].mockReturnValue(mock);
    }
  });

  // from() should also return the chainable mock
  mock.from.mockReturnValue(mock);

  return mock;
}

/**
 * Creates a complete Supabase client mock
 */
export function createSupabaseClientMock() {
  return {
    auth: {
      getUser: vi.fn(),
      getSession: vi.fn(),
      signInWithPassword: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
      onAuthStateChange: vi.fn(() => ({
        data: { subscription: { unsubscribe: vi.fn() } },
      })),
    },
    ...createSupabaseQueryMock(),
  };
}

/**
 * Mocks successful authentication
 */
export function mockAuthSuccess(userId: string) {
  return {
    user: { id: userId },
  };
}

/**
 * Mocks authentication failure
 */
export function mockAuthFailure() {
  return {
    error: new Response(JSON.stringify({ success: false, error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    }),
  };
}

/**
 * Creates a UUID v4
 */
export function createMockUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Creates a mock date in YYYY-MM-DD format
 */
export function createMockDate(offset = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().split('T')[0];
}
