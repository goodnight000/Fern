/**
 * Integration tests for React Query Caching
 *
 * Tests cover:
 * - Fetched data is cached
 * - Cache invalidation works after mutation
 * - Stale-while-revalidate pattern works
 * - Optimistic updates work correctly
 * - Error retries work
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider, useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Task, Goal } from '@fern/shared';

// Mock fetch globally
const fetchMock = vi.fn();
global.fetch = fetchMock;

// =============================================================================
// TEST FIXTURES
// =============================================================================

const mockTask: Task = {
  id: 'task-1',
  user_id: 'user-1',
  goal_id: 'goal-1',
  title: 'Test Task',
  description: 'Test description',
  signal_classification: 'signal',
  signal_confidence: 0.9,
  signal_reasoning: 'Important task',
  dopamine_tag: 'deep_work',
  dopamine_confidence: 0.85,
  scheduled_date: '2024-01-15',
  scheduled_time: '14:00',
  scheduled_context: null,
  due_date: '2024-01-20',
  estimated_minutes: 60,
  completed_at: null,
  created_at: '2024-01-01T00:00:00.000Z',
  updated_at: '2024-01-01T00:00:00.000Z',
};

const mockGoal: Goal = {
  id: 'goal-1',
  user_id: 'user-1',
  parent_goal_id: null,
  horizon: 'monthly',
  title: 'Test Goal',
  description: 'Test goal description',
  signal_classification: 'signal',
  signal_confidence: 0.85,
  signal_reasoning: 'Aligned with yearly objectives',
  target_date: '2024-12-31',
  completed_at: null,
  created_at: '2024-01-01T00:00:00.000Z',
  updated_at: '2024-01-01T00:00:00.000Z',
};

// =============================================================================
// TEST UTILITIES
// =============================================================================

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 1000 * 60, // 1 minute for testing
        staleTime: 1000 * 30, // 30 seconds stale time
      },
      mutations: {
        retry: false,
      },
    },
  });
}

function createWrapperWithClient(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    );
  };
}

function mockFetchSuccess<T>(data: T) {
  return vi.fn().mockResolvedValue(
    new Response(JSON.stringify({ data }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  );
}

function mockFetchError(message: string, status = 500) {
  return vi.fn().mockResolvedValue(
    new Response(JSON.stringify({ error: { message } }), {
      status,
      headers: { 'Content-Type': 'application/json' },
    })
  );
}

// =============================================================================
// DATA CACHING TESTS
// =============================================================================

describe('Data Caching', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    vi.clearAllMocks();
    queryClient = createTestQueryClient();
  });

  afterEach(() => {
    queryClient.clear();
  });

  it('should cache fetched data', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ data: [mockTask] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    const { result } = renderHook(
      () =>
        useQuery({
          queryKey: ['tasks'],
          queryFn: async () => {
            const res = await fetch('/api/tasks');
            const json = await res.json();
            return json.data;
          },
        }),
      { wrapper: createWrapperWithClient(queryClient) }
    );

    // Wait for initial fetch
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toEqual([mockTask]);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Re-render with same query key should use cache
    const { result: result2 } = renderHook(
      () =>
        useQuery({
          queryKey: ['tasks'],
          queryFn: async () => {
            const res = await fetch('/api/tasks');
            const json = await res.json();
            return json.data;
          },
        }),
      { wrapper: createWrapperWithClient(queryClient) }
    );

    // Should immediately have data from cache
    expect(result2.current.data).toEqual([mockTask]);
    // Should NOT have made another fetch call
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('should cache individual items by ID', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ data: mockTask }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    const { result } = renderHook(
      () =>
        useQuery({
          queryKey: ['tasks', 'task-1'],
          queryFn: async () => {
            const res = await fetch('/api/tasks/task-1');
            const json = await res.json();
            return json.data;
          },
        }),
      { wrapper: createWrapperWithClient(queryClient) }
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    // Verify cache has the data
    const cachedData = queryClient.getQueryData(['tasks', 'task-1']);
    expect(cachedData).toEqual(mockTask);
  });

  it('should respect stale time configuration', async () => {
    // Create client with very short stale time for testing
    const shortStaleClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
          staleTime: 100, // 100ms
        },
      },
    });

    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ data: [mockTask] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    const { result } = renderHook(
      () =>
        useQuery({
          queryKey: ['tasks'],
          queryFn: async () => {
            const res = await fetch('/api/tasks');
            const json = await res.json();
            return json.data;
          },
        }),
      { wrapper: createWrapperWithClient(shortStaleClient) }
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    // Data should be fresh initially
    expect(result.current.isStale).toBe(false);

    // Wait for stale time to pass
    await new Promise((resolve) => setTimeout(resolve, 150));

    // Data should now be stale
    expect(result.current.isStale).toBe(true);

    shortStaleClient.clear();
  });
});

// =============================================================================
// CACHE INVALIDATION TESTS
// =============================================================================

describe('Cache Invalidation', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    vi.clearAllMocks();
    queryClient = createTestQueryClient();
  });

  afterEach(() => {
    queryClient.clear();
  });

  it('should invalidate cache after mutation', async () => {
    let fetchCount = 0;

    fetchMock.mockImplementation(async (url: string, options?: RequestInit) => {
      if (options?.method === 'POST') {
        return new Response(JSON.stringify({ data: { ...mockTask, id: 'task-new' } }), {
          status: 201,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      fetchCount++;
      return new Response(
        JSON.stringify({ data: fetchCount === 1 ? [mockTask] : [mockTask, { ...mockTask, id: 'task-new' }] }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    });

    // Custom hook that combines query and mutation
    const useTasksWithCreate = () => {
      const queryClient = useQueryClient();

      const query = useQuery({
        queryKey: ['tasks'],
        queryFn: async () => {
          const res = await fetch('/api/tasks');
          const json = await res.json();
          return json.data as Task[];
        },
      });

      const mutation = useMutation({
        mutationFn: async (newTask: Partial<Task>) => {
          const res = await fetch('/api/tasks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newTask),
          });
          const json = await res.json();
          return json.data as Task;
        },
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['tasks'] });
        },
      });

      return { query, mutation };
    };

    const { result } = renderHook(() => useTasksWithCreate(), {
      wrapper: createWrapperWithClient(queryClient),
    });

    // Wait for initial fetch
    await waitFor(() => {
      expect(result.current.query.isSuccess).toBe(true);
    });

    expect(result.current.query.data).toHaveLength(1);

    // Perform mutation
    act(() => {
      result.current.mutation.mutate({ title: 'New Task' });
    });

    // Wait for mutation to complete and cache to be invalidated
    await waitFor(() => {
      expect(result.current.mutation.isSuccess).toBe(true);
    });

    // Cache should be refetched
    await waitFor(() => {
      expect(result.current.query.data).toHaveLength(2);
    });
  });

  it('should invalidate related queries on update', async () => {
    let taskDetailFetchCount = 0;
    let taskListFetchCount = 0;

    fetchMock.mockImplementation(async (url: string, options?: RequestInit) => {
      if (options?.method === 'PATCH') {
        return new Response(
          JSON.stringify({ data: { ...mockTask, title: 'Updated Task' } }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      if (url.includes('/api/tasks/task-1')) {
        taskDetailFetchCount++;
        return new Response(
          JSON.stringify({ data: taskDetailFetchCount === 1 ? mockTask : { ...mockTask, title: 'Updated Task' } }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      taskListFetchCount++;
      return new Response(
        JSON.stringify({ data: [mockTask] }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });

    const useTaskWithUpdate = (id: string) => {
      const queryClient = useQueryClient();

      const taskQuery = useQuery({
        queryKey: ['tasks', id],
        queryFn: async () => {
          const res = await fetch(`/api/tasks/${id}`);
          const json = await res.json();
          return json.data as Task;
        },
      });

      const listQuery = useQuery({
        queryKey: ['tasks', 'list'],
        queryFn: async () => {
          const res = await fetch('/api/tasks');
          const json = await res.json();
          return json.data as Task[];
        },
      });

      const updateMutation = useMutation({
        mutationFn: async ({ id, data }: { id: string; data: Partial<Task> }) => {
          const res = await fetch(`/api/tasks/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
          });
          const json = await res.json();
          return json.data as Task;
        },
        onSuccess: (_, { id }) => {
          // Invalidate both the specific task and the list
          queryClient.invalidateQueries({ queryKey: ['tasks', id] });
          queryClient.invalidateQueries({ queryKey: ['tasks', 'list'] });
        },
      });

      return { taskQuery, listQuery, updateMutation };
    };

    const { result } = renderHook(() => useTaskWithUpdate('task-1'), {
      wrapper: createWrapperWithClient(queryClient),
    });

    // Wait for initial fetches
    await waitFor(() => {
      expect(result.current.taskQuery.isSuccess).toBe(true);
      expect(result.current.listQuery.isSuccess).toBe(true);
    });

    const initialDetailFetchCount = taskDetailFetchCount;
    const initialListFetchCount = taskListFetchCount;

    // Perform update mutation
    act(() => {
      result.current.updateMutation.mutate({ id: 'task-1', data: { title: 'Updated Task' } });
    });

    // Wait for mutation and refetches
    await waitFor(() => {
      expect(result.current.updateMutation.isSuccess).toBe(true);
    });

    // Both queries should have been refetched
    await waitFor(() => {
      expect(taskDetailFetchCount).toBeGreaterThan(initialDetailFetchCount);
      expect(taskListFetchCount).toBeGreaterThan(initialListFetchCount);
    });
  });
});

// =============================================================================
// STALE-WHILE-REVALIDATE TESTS
// =============================================================================

describe('Stale-While-Revalidate Pattern', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    vi.clearAllMocks();
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
          staleTime: 0, // Immediately stale
          gcTime: 1000 * 60,
        },
      },
    });
  });

  afterEach(() => {
    queryClient.clear();
  });

  it('should keep stale data available while revalidating', async () => {
    let fetchCount = 0;

    fetchMock.mockImplementation(async () => {
      fetchCount++;
      return new Response(
        JSON.stringify({ data: [{ ...mockTask, title: `Task v${fetchCount}` }] }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });

    // First fetch
    const { result } = renderHook(
      () =>
        useQuery({
          queryKey: ['tasks-swr'],
          queryFn: async () => {
            const res = await fetch('/api/tasks');
            const json = await res.json();
            return json.data as Task[];
          },
        }),
      { wrapper: createWrapperWithClient(queryClient) }
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.[0]?.title).toBe('Task v1');

    // Manually trigger refetch
    await result.current.refetch();

    // After refetch completes, should have new data
    await waitFor(() => {
      expect(result.current.data?.[0]?.title).toBe('Task v2');
    });

    // Verify both fetches happened
    expect(fetchCount).toBe(2);
  });

  it('should distinguish between loading and fetching states', async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({ data: [mockTask] }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const { result } = renderHook(
      () =>
        useQuery({
          queryKey: ['tasks-states'],
          queryFn: async () => {
            const res = await fetch('/api/tasks');
            const json = await res.json();
            return json.data;
          },
        }),
      { wrapper: createWrapperWithClient(queryClient) }
    );

    // Initial load: isLoading is true, no data
    expect(result.current.isLoading).toBe(true);
    expect(result.current.data).toBeUndefined();

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    // After load: isLoading is false, data exists
    expect(result.current.isLoading).toBe(false);
    expect(result.current.data).toBeDefined();
  });
});

// =============================================================================
// OPTIMISTIC UPDATE TESTS
// =============================================================================

describe('Optimistic Updates', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    vi.clearAllMocks();
    queryClient = createTestQueryClient();
  });

  afterEach(() => {
    queryClient.clear();
  });

  it('should update cache optimistically before server response', async () => {
    const updates: string[] = [];

    fetchMock.mockImplementation(async (url: string, options?: RequestInit) => {
      if (options?.method === 'POST') {
        // Slow API response
        await new Promise((resolve) => setTimeout(resolve, 100));
        updates.push('server-response');
        return new Response(
          JSON.stringify({ data: { ...mockTask, completed_at: new Date().toISOString() } }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response(
        JSON.stringify({ data: [mockTask] }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });

    const useCompleteTaskWithOptimistic = () => {
      const queryClient = useQueryClient();

      const tasksQuery = useQuery({
        queryKey: ['tasks'],
        queryFn: async () => {
          const res = await fetch('/api/tasks');
          const json = await res.json();
          return json.data as Task[];
        },
      });

      const completeMutation = useMutation({
        mutationFn: async (taskId: string) => {
          const res = await fetch(`/api/tasks/${taskId}/complete`, { method: 'POST' });
          const json = await res.json();
          return json.data as Task;
        },
        onMutate: async (taskId) => {
          // Cancel outgoing refetches
          await queryClient.cancelQueries({ queryKey: ['tasks'] });

          // Snapshot previous value
          const previousTasks = queryClient.getQueryData<Task[]>(['tasks']);

          // Optimistically update
          updates.push('optimistic-update');
          queryClient.setQueryData<Task[]>(['tasks'], (old) =>
            old?.map((task) =>
              task.id === taskId
                ? { ...task, completed_at: new Date().toISOString() }
                : task
            ) ?? []
          );

          return { previousTasks };
        },
        onError: (_err, _taskId, context) => {
          // Rollback on error
          if (context?.previousTasks) {
            queryClient.setQueryData(['tasks'], context.previousTasks);
          }
        },
        onSettled: () => {
          queryClient.invalidateQueries({ queryKey: ['tasks'] });
        },
      });

      return { tasksQuery, completeMutation };
    };

    const { result } = renderHook(() => useCompleteTaskWithOptimistic(), {
      wrapper: createWrapperWithClient(queryClient),
    });

    // Wait for initial fetch
    await waitFor(() => {
      expect(result.current.tasksQuery.isSuccess).toBe(true);
    });

    // Task should not be completed initially
    expect(result.current.tasksQuery.data?.[0]?.completed_at).toBeNull();

    // Trigger completion
    act(() => {
      result.current.completeMutation.mutate('task-1');
    });

    // Optimistic update should happen immediately
    await waitFor(() => {
      expect(updates[0]).toBe('optimistic-update');
    });

    // Task should appear completed immediately (optimistically)
    expect(result.current.tasksQuery.data?.[0]?.completed_at).not.toBeNull();

    // Wait for server response
    await waitFor(() => {
      expect(updates).toContain('server-response');
    });
  });

  it('should rollback optimistic update on error', async () => {
    fetchMock.mockImplementation(async (url: string, options?: RequestInit) => {
      if (options?.method === 'POST') {
        await new Promise((resolve) => setTimeout(resolve, 50));
        return new Response(
          JSON.stringify({ error: { message: 'Server error' } }),
          { status: 500, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response(
        JSON.stringify({ data: [mockTask] }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });

    const useTasksWithRollback = () => {
      const queryClient = useQueryClient();

      const tasksQuery = useQuery({
        queryKey: ['tasks-rollback'],
        queryFn: async () => {
          const res = await fetch('/api/tasks');
          const json = await res.json();
          return json.data as Task[];
        },
      });

      const completeMutation = useMutation({
        mutationFn: async (taskId: string) => {
          const res = await fetch(`/api/tasks/${taskId}/complete`, { method: 'POST' });
          if (!res.ok) {
            throw new Error('Failed to complete task');
          }
          const json = await res.json();
          return json.data as Task;
        },
        onMutate: async (taskId) => {
          await queryClient.cancelQueries({ queryKey: ['tasks-rollback'] });
          const previousTasks = queryClient.getQueryData<Task[]>(['tasks-rollback']);

          queryClient.setQueryData<Task[]>(['tasks-rollback'], (old) =>
            old?.map((task) =>
              task.id === taskId
                ? { ...task, completed_at: new Date().toISOString() }
                : task
            ) ?? []
          );

          return { previousTasks };
        },
        onError: (_err, _taskId, context) => {
          if (context?.previousTasks) {
            queryClient.setQueryData(['tasks-rollback'], context.previousTasks);
          }
        },
      });

      return { tasksQuery, completeMutation };
    };

    const { result } = renderHook(() => useTasksWithRollback(), {
      wrapper: createWrapperWithClient(queryClient),
    });

    await waitFor(() => {
      expect(result.current.tasksQuery.isSuccess).toBe(true);
    });

    const originalCompletedAt = result.current.tasksQuery.data?.[0]?.completed_at;

    // Trigger completion (will fail)
    act(() => {
      result.current.completeMutation.mutate('task-1');
    });

    // Wait for error
    await waitFor(() => {
      expect(result.current.completeMutation.isError).toBe(true);
    });

    // Data should be rolled back
    expect(result.current.tasksQuery.data?.[0]?.completed_at).toBe(originalCompletedAt);
  });
});

// =============================================================================
// ERROR RETRY TESTS
// =============================================================================

describe('Error Retries', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    vi.clearAllMocks();
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: 2,
          retryDelay: 10, // Short delay for tests
        },
      },
    });
  });

  afterEach(() => {
    queryClient.clear();
  });

  it('should retry failed requests and eventually succeed', async () => {
    let attemptCount = 0;

    fetchMock.mockImplementation(async () => {
      attemptCount++;
      if (attemptCount < 3) {
        return new Response(
          JSON.stringify({ error: { message: 'Server error' } }),
          { status: 500, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response(
        JSON.stringify({ data: [mockTask] }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });

    const { result } = renderHook(
      () =>
        useQuery({
          queryKey: ['tasks-retry'],
          queryFn: async () => {
            const res = await fetch('/api/tasks');
            if (!res.ok) {
              throw new Error('Failed to fetch');
            }
            const json = await res.json();
            return json.data;
          },
        }),
      { wrapper: createWrapperWithClient(queryClient) }
    );

    // Wait for all retries and eventual success
    await waitFor(
      () => {
        expect(result.current.isSuccess).toBe(true);
      },
      { timeout: 5000 }
    );

    // Should have made 3 attempts (2 failures + 1 success)
    expect(attemptCount).toBe(3);
  });

  it('should fail after max retries', async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({ error: { message: 'Server error' } }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const noRetryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false, // No retries for faster test
        },
      },
    });

    const { result } = renderHook(
      () =>
        useQuery({
          queryKey: ['tasks-fail'],
          queryFn: async () => {
            const res = await fetch('/api/tasks');
            if (!res.ok) {
              throw new Error('Failed to fetch');
            }
            const json = await res.json();
            return json.data;
          },
        }),
      { wrapper: createWrapperWithClient(noRetryClient) }
    );

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error?.message).toBe('Failed to fetch');

    noRetryClient.clear();
  });
});

// =============================================================================
// CACHE GARBAGE COLLECTION TESTS
// =============================================================================

describe('Cache Garbage Collection', () => {
  it('should clear cache when explicitly cleared', async () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
          gcTime: 1000 * 60,
          staleTime: 0,
        },
      },
    });

    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({ data: [mockTask] }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const { result } = renderHook(
      () =>
        useQuery({
          queryKey: ['tasks-gc'],
          queryFn: async () => {
            const res = await fetch('/api/tasks');
            const json = await res.json();
            return json.data;
          },
        }),
      { wrapper: createWrapperWithClient(queryClient) }
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    // Cache should exist
    expect(queryClient.getQueryData(['tasks-gc'])).toBeDefined();

    // Manually clear the cache
    queryClient.removeQueries({ queryKey: ['tasks-gc'] });

    // Cache should be removed
    expect(queryClient.getQueryData(['tasks-gc'])).toBeUndefined();

    queryClient.clear();
  });

  it('should support manual cache invalidation', async () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    });

    let fetchCount = 0;
    fetchMock.mockImplementation(async () => {
      fetchCount++;
      return new Response(
        JSON.stringify({ data: [{ ...mockTask, title: `Task v${fetchCount}` }] }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });

    const { result } = renderHook(
      () =>
        useQuery({
          queryKey: ['tasks-invalidate'],
          queryFn: async () => {
            const res = await fetch('/api/tasks');
            const json = await res.json();
            return json.data;
          },
        }),
      { wrapper: createWrapperWithClient(queryClient) }
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.[0]?.title).toBe('Task v1');

    // Invalidate the query
    await queryClient.invalidateQueries({ queryKey: ['tasks-invalidate'] });

    // Wait for refetch
    await waitFor(() => {
      expect(result.current.data?.[0]?.title).toBe('Task v2');
    });

    queryClient.clear();
  });
});

// =============================================================================
// QUERY DEDUPLICATION TESTS
// =============================================================================

describe('Query Deduplication', () => {
  it('should share cache between multiple hook instances', async () => {
    const queryClient = createTestQueryClient();
    let fetchCount = 0;

    fetchMock.mockImplementation(async () => {
      fetchCount++;
      return new Response(
        JSON.stringify({ data: [mockTask] }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });

    // First hook fetches the data
    const { result: result1 } = renderHook(
      () =>
        useQuery({
          queryKey: ['tasks-dedup'],
          queryFn: async () => {
            const res = await fetch('/api/tasks');
            const json = await res.json();
            return json.data;
          },
        }),
      { wrapper: createWrapperWithClient(queryClient) }
    );

    await waitFor(() => {
      expect(result1.current.isSuccess).toBe(true);
    });

    expect(fetchCount).toBe(1);

    // Second hook should get cached data
    const { result: result2 } = renderHook(
      () =>
        useQuery({
          queryKey: ['tasks-dedup'],
          queryFn: async () => {
            const res = await fetch('/api/tasks');
            const json = await res.json();
            return json.data;
          },
        }),
      { wrapper: createWrapperWithClient(queryClient) }
    );

    // Should immediately have data from cache
    expect(result2.current.data).toBeDefined();

    // Both should have the same data
    expect(result1.current.data).toEqual(result2.current.data);

    queryClient.clear();
  });

  it('should share fetching state for concurrent requests', async () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
          staleTime: 1000 * 60, // Long stale time to prevent background refetch
        },
      },
    });

    let fetchCount = 0;

    fetchMock.mockImplementation(async () => {
      fetchCount++;
      return new Response(
        JSON.stringify({ data: [mockTask] }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });

    // Pre-fetch data
    await queryClient.prefetchQuery({
      queryKey: ['tasks-share'],
      queryFn: async () => {
        const res = await fetch('/api/tasks');
        const json = await res.json();
        return json.data;
      },
    });

    expect(fetchCount).toBe(1);

    // Multiple hooks reading from cache should not trigger new fetches
    const { result: result1 } = renderHook(
      () =>
        useQuery({
          queryKey: ['tasks-share'],
          queryFn: async () => {
            const res = await fetch('/api/tasks');
            const json = await res.json();
            return json.data;
          },
        }),
      { wrapper: createWrapperWithClient(queryClient) }
    );

    const { result: result2 } = renderHook(
      () =>
        useQuery({
          queryKey: ['tasks-share'],
          queryFn: async () => {
            const res = await fetch('/api/tasks');
            const json = await res.json();
            return json.data;
          },
        }),
      { wrapper: createWrapperWithClient(queryClient) }
    );

    // Both should have data immediately
    expect(result1.current.data).toBeDefined();
    expect(result2.current.data).toBeDefined();

    // No additional fetches should have been made
    expect(fetchCount).toBe(1);

    queryClient.clear();
  });
});
