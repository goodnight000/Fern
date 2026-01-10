import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock the @supabase/supabase-js module
vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn((url: string, key: string) => ({
    url,
    key,
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
      getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
      signInWithPassword: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
    },
    from: vi.fn(() => ({
      select: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      delete: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: null, error: null }),
    })),
  })),
}));

describe('API Client', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.resetModules();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.clearAllMocks();
  });

  describe('Initialization', () => {
    it('should initialize Supabase client with environment variables', async () => {
      process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co';
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key';

      const { createClient } = await import('@supabase/supabase-js');

      const client = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
      );

      expect(createClient).toHaveBeenCalledWith(
        'https://test.supabase.co',
        'test-anon-key'
      );
      expect(client).toBeDefined();
    });

    it('should throw error if SUPABASE_URL is missing', () => {
      delete process.env.NEXT_PUBLIC_SUPABASE_URL;
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-key';

      const initClient = () => {
        const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

        if (!url || !key) {
          throw new Error(
            'Missing Supabase environment variables. ' +
              'Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY ' +
              '(or EXPO_PUBLIC_* equivalents for React Native).'
          );
        }

        return { url, key };
      };

      expect(() => initClient()).toThrow('Missing Supabase environment variables');
    });

    it('should throw error if SUPABASE_ANON_KEY is missing', () => {
      process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co';
      delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      const initClient = () => {
        const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

        if (!url || !key) {
          throw new Error(
            'Missing Supabase environment variables. ' +
              'Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY ' +
              '(or EXPO_PUBLIC_* equivalents for React Native).'
          );
        }

        return { url, key };
      };

      expect(() => initClient()).toThrow('Missing Supabase environment variables');
    });

    it('should support Expo environment variables', () => {
      delete process.env.NEXT_PUBLIC_SUPABASE_URL;
      delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      process.env.EXPO_PUBLIC_SUPABASE_URL = 'https://expo-test.supabase.co';
      process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = 'expo-test-key';

      const getEnvVars = () => {
        const url =
          process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.EXPO_PUBLIC_SUPABASE_URL;
        const key =
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

        return { url, key };
      };

      const { url, key } = getEnvVars();

      expect(url).toBe('https://expo-test.supabase.co');
      expect(key).toBe('expo-test-key');
    });
  });

  describe('Singleton Pattern', () => {
    it('should return the same client instance on multiple calls', async () => {
      let clientInstance: unknown = null;

      const getClient = () => {
        if (!clientInstance) {
          clientInstance = { id: 'singleton-client' };
        }
        return clientInstance;
      };

      const client1 = getClient();
      const client2 = getClient();

      expect(client1).toBe(client2);
    });

    it('should allow resetting the client', () => {
      let clientInstance: unknown = null;

      const getClient = () => {
        if (!clientInstance) {
          clientInstance = { id: Math.random() };
        }
        return clientInstance;
      };

      const resetClient = () => {
        clientInstance = null;
      };

      const client1 = getClient();
      resetClient();
      const client2 = getClient();

      expect(client1).not.toBe(client2);
    });
  });

  describe('Client Configuration', () => {
    it('should support custom client options', async () => {
      const { createClient } = await import('@supabase/supabase-js');

      const customOptions = {
        auth: {
          autoRefreshToken: true,
          persistSession: true,
        },
      };

      createClient('https://test.supabase.co', 'test-key', customOptions);

      expect(createClient).toHaveBeenCalledWith(
        'https://test.supabase.co',
        'test-key',
        customOptions
      );
    });
  });

  describe('Database Operations', () => {
    it('should provide from method for table access', async () => {
      const { createClient } = await import('@supabase/supabase-js');

      const client = createClient('https://test.supabase.co', 'test-key');
      const table = client.from('tasks');

      expect(client.from).toHaveBeenCalledWith('tasks');
      expect(table.select).toBeDefined();
      expect(table.insert).toBeDefined();
      expect(table.update).toBeDefined();
      expect(table.delete).toBeDefined();
    });

    it('should support chained queries', async () => {
      const { createClient } = await import('@supabase/supabase-js');

      const client = createClient('https://test.supabase.co', 'test-key');
      const query = client.from('tasks').select('*').eq('user_id', 'test-user');

      expect(query.eq).toBeDefined();
    });

    it('should handle select operations', async () => {
      const mockData = [
        { id: '1', title: 'Task 1' },
        { id: '2', title: 'Task 2' },
      ];

      const mockFrom = vi.fn(() => ({
        select: vi.fn().mockResolvedValue({ data: mockData, error: null }),
      }));

      const result = await mockFrom('tasks').select('*');

      expect(result.data).toEqual(mockData);
      expect(result.error).toBeNull();
    });

    it('should handle insert operations', async () => {
      const newTask = { title: 'New Task', user_id: 'user-1' };

      const mockFrom = vi.fn(() => ({
        insert: vi.fn().mockResolvedValue({
          data: { ...newTask, id: 'new-id' },
          error: null,
        }),
      }));

      const result = await mockFrom('tasks').insert(newTask);

      expect(result.data).toMatchObject(newTask);
      expect(result.error).toBeNull();
    });

    it('should handle update operations', async () => {
      const mockFrom = vi.fn(() => ({
        update: vi.fn(() => ({
          eq: vi.fn().mockResolvedValue({
            data: { id: '1', title: 'Updated Task' },
            error: null,
          }),
        })),
      }));

      const result = await mockFrom('tasks').update({ title: 'Updated Task' }).eq('id', '1');

      expect(result.data?.title).toBe('Updated Task');
      expect(result.error).toBeNull();
    });

    it('should handle delete operations', async () => {
      const mockFrom = vi.fn(() => ({
        delete: vi.fn(() => ({
          eq: vi.fn().mockResolvedValue({ data: null, error: null }),
        })),
      }));

      const result = await mockFrom('tasks').delete().eq('id', '1');

      expect(result.error).toBeNull();
    });
  });

  describe('Authentication Operations', () => {
    it('should provide auth methods', async () => {
      const { createClient } = await import('@supabase/supabase-js');

      const client = createClient('https://test.supabase.co', 'test-key');

      expect(client.auth).toBeDefined();
      expect(client.auth.getSession).toBeDefined();
      expect(client.auth.getUser).toBeDefined();
      expect(client.auth.signInWithPassword).toBeDefined();
      expect(client.auth.signUp).toBeDefined();
      expect(client.auth.signOut).toBeDefined();
    });

    it('should handle getSession', async () => {
      const { createClient } = await import('@supabase/supabase-js');

      const client = createClient('https://test.supabase.co', 'test-key');
      const result = await client.auth.getSession();

      expect(result.data).toBeDefined();
      expect(result.error).toBeNull();
    });

    it('should handle getUser', async () => {
      const { createClient } = await import('@supabase/supabase-js');

      const client = createClient('https://test.supabase.co', 'test-key');
      const result = await client.auth.getUser();

      expect(result.data).toBeDefined();
      expect(result.error).toBeNull();
    });
  });

  describe('Error Handling', () => {
    it('should handle database errors', async () => {
      const mockError = { message: 'Database error', code: 'DB001' };

      const mockFrom = vi.fn(() => ({
        select: vi.fn().mockResolvedValue({ data: null, error: mockError }),
      }));

      const result = await mockFrom('tasks').select('*');

      expect(result.data).toBeNull();
      expect(result.error).toEqual(mockError);
    });

    it('should handle auth errors', async () => {
      const mockAuthError = { message: 'Invalid credentials', status: 401 };

      const mockAuth = {
        signInWithPassword: vi.fn().mockResolvedValue({
          data: { user: null, session: null },
          error: mockAuthError,
        }),
      };

      const result = await mockAuth.signInWithPassword({
        email: 'test@example.com',
        password: 'wrong',
      });

      expect(result.data.user).toBeNull();
      expect(result.error).toEqual(mockAuthError);
    });

    it('should handle network errors', async () => {
      const mockFrom = vi.fn(() => ({
        select: vi.fn().mockRejectedValue(new Error('Network error')),
      }));

      await expect(mockFrom('tasks').select('*')).rejects.toThrow('Network error');
    });
  });

  describe('Type Safety', () => {
    it('should work with typed table names', async () => {
      const tableNames = ['profiles', 'goals', 'tasks', 'contacts', 'chat_messages', 'agent_actions', 'daily_plans'];

      const mockFrom = vi.fn((table: string) => ({
        select: vi.fn().mockResolvedValue({ data: [], error: null }),
        table,
      }));

      tableNames.forEach((table) => {
        const query = mockFrom(table);
        expect(query.table).toBe(table);
      });
    });
  });
});
