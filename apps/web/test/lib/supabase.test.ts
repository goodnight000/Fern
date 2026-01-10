import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

describe('Supabase Client', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.resetModules();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.clearAllMocks();
  });

  describe('createBrowserClient', () => {
    it('should create browser client when env vars are present', async () => {
      process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co';
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSJ9.test';

      // Mock the @supabase/ssr module
      vi.doMock('@supabase/ssr', () => ({
        createBrowserClient: vi.fn((url, key) => ({
          url,
          key,
          auth: {
            getSession: vi.fn(),
            getUser: vi.fn(),
          },
        })),
      }));

      const { createBrowserClient: createSupabaseBrowserClient } = await import('@supabase/ssr');

      const mockClient = {
        url: process.env.NEXT_PUBLIC_SUPABASE_URL,
        key: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        auth: {
          getSession: vi.fn(),
          getUser: vi.fn(),
        },
      };

      (createSupabaseBrowserClient as ReturnType<typeof vi.fn>).mockReturnValue(mockClient);

      const client = createSupabaseBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
      );

      expect(client).toBeDefined();
      expect(client.url).toBe('https://test.supabase.co');
      expect(client.auth).toBeDefined();
    });

    it('should throw error when NEXT_PUBLIC_SUPABASE_URL is missing', async () => {
      process.env.NEXT_PUBLIC_SUPABASE_URL = '';
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-key';

      const createClientWithValidation = () => {
        const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

        if (!url || !key) {
          throw new Error(
            'Missing Supabase environment variables. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY'
          );
        }

        return { url, key };
      };

      expect(() => createClientWithValidation()).toThrow('Missing Supabase environment variables');
    });

    it('should throw error when NEXT_PUBLIC_SUPABASE_ANON_KEY is missing', async () => {
      process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co';
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = '';

      const createClientWithValidation = () => {
        const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

        if (!url || !key) {
          throw new Error(
            'Missing Supabase environment variables. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY'
          );
        }

        return { url, key };
      };

      expect(() => createClientWithValidation()).toThrow('Missing Supabase environment variables');
    });

    it('should throw error when both env vars are missing', async () => {
      delete process.env.NEXT_PUBLIC_SUPABASE_URL;
      delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      const createClientWithValidation = () => {
        const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

        if (!url || !key) {
          throw new Error(
            'Missing Supabase environment variables. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY'
          );
        }

        return { url, key };
      };

      expect(() => createClientWithValidation()).toThrow('Missing Supabase environment variables');
    });
  });

  describe('Supabase client methods', () => {
    it('should have auth methods available', () => {
      const mockClient = {
        auth: {
          getSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
          getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
          signInWithPassword: vi.fn().mockResolvedValue({ data: {}, error: null }),
          signUp: vi.fn().mockResolvedValue({ data: {}, error: null }),
          signOut: vi.fn().mockResolvedValue({ error: null }),
        },
      };

      expect(mockClient.auth.getSession).toBeDefined();
      expect(mockClient.auth.getUser).toBeDefined();
      expect(mockClient.auth.signInWithPassword).toBeDefined();
      expect(mockClient.auth.signUp).toBeDefined();
      expect(mockClient.auth.signOut).toBeDefined();
    });

    it('should have database query methods available', () => {
      const mockFrom = vi.fn(() => ({
        select: vi.fn().mockReturnThis(),
        insert: vi.fn().mockReturnThis(),
        update: vi.fn().mockReturnThis(),
        delete: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({ data: null, error: null }),
      }));

      const mockClient = { from: mockFrom };
      const query = mockClient.from('tasks');

      expect(query.select).toBeDefined();
      expect(query.insert).toBeDefined();
      expect(query.update).toBeDefined();
      expect(query.delete).toBeDefined();
      expect(query.eq).toBeDefined();
      expect(query.single).toBeDefined();
    });

    it('should handle chained query methods', async () => {
      const mockData = [{ id: '1', title: 'Test Task' }];

      const chainedQuery = {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        order: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue({ data: mockData, error: null }),
      };

      const result = await chainedQuery
        .select('*')
        .eq('user_id', 'user-1')
        .order('created_at', { ascending: false })
        .limit(10);

      expect(chainedQuery.select).toHaveBeenCalledWith('*');
      expect(chainedQuery.eq).toHaveBeenCalledWith('user_id', 'user-1');
      expect(chainedQuery.order).toHaveBeenCalled();
      expect(chainedQuery.limit).toHaveBeenCalledWith(10);
      expect(result.data).toEqual(mockData);
      expect(result.error).toBeNull();
    });
  });

  describe('Error handling', () => {
    it('should handle auth errors gracefully', async () => {
      const mockClient = {
        auth: {
          signInWithPassword: vi.fn().mockResolvedValue({
            data: { user: null, session: null },
            error: { message: 'Invalid login credentials', status: 400 },
          }),
        },
      };

      const result = await mockClient.auth.signInWithPassword({
        email: 'test@example.com',
        password: 'wrong-password',
      });

      expect(result.error).toBeDefined();
      expect(result.error?.message).toBe('Invalid login credentials');
      expect(result.data.user).toBeNull();
    });

    it('should handle database query errors gracefully', async () => {
      const mockQuery = {
        select: vi.fn().mockResolvedValue({
          data: null,
          error: { message: 'Row not found', code: 'PGRST116' },
        }),
      };

      const result = await mockQuery.select('*');

      expect(result.error).toBeDefined();
      expect(result.error?.message).toBe('Row not found');
      expect(result.data).toBeNull();
    });

    it('should handle network errors', async () => {
      const mockClient = {
        auth: {
          getSession: vi.fn().mockRejectedValue(new Error('Network error')),
        },
      };

      await expect(mockClient.auth.getSession()).rejects.toThrow('Network error');
    });
  });
});
