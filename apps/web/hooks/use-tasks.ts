import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
  type UseMutationOptions,
} from '@tanstack/react-query';
import type {
  Task,
  ApiResponse,
  CreateTaskRequest,
  UpdateTaskRequest,
  TaskFilters,
} from '@fern/shared';
import { queryKeys } from '@/components/providers';

/**
 * API helper functions for tasks
 * These handle the fetch requests and response parsing
 */

async function fetchTasks(filters?: TaskFilters): Promise<Task[]> {
  const params = new URLSearchParams();

  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, String(value));
      }
    });
  }

  const url = `/api/tasks${params.toString() ? `?${params.toString()}` : ''}`;
  const response = await fetch(url);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to fetch tasks');
  }

  const result: ApiResponse<Task[]> = await response.json();

  if (result.error) {
    throw new Error(result.error.message);
  }

  return result.data ?? [];
}

async function fetchTask(id: string): Promise<Task> {
  const response = await fetch(`/api/tasks/${id}`);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to fetch task');
  }

  const result: ApiResponse<Task> = await response.json();

  if (result.error) {
    throw new Error(result.error.message);
  }

  if (!result.data) {
    throw new Error('Task not found');
  }

  return result.data;
}

async function fetchTodayTasks(): Promise<Task[]> {
  const response = await fetch('/api/tasks/today');

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to fetch today tasks');
  }

  const result: ApiResponse<Task[]> = await response.json();

  if (result.error) {
    throw new Error(result.error.message);
  }

  return result.data ?? [];
}

async function createTask(data: CreateTaskRequest): Promise<Task> {
  const response = await fetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to create task');
  }

  const result: ApiResponse<Task> = await response.json();

  if (result.error) {
    throw new Error(result.error.message);
  }

  if (!result.data) {
    throw new Error('Failed to create task');
  }

  return result.data;
}

async function updateTask(id: string, data: UpdateTaskRequest): Promise<Task> {
  const response = await fetch(`/api/tasks/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to update task');
  }

  const result: ApiResponse<Task> = await response.json();

  if (result.error) {
    throw new Error(result.error.message);
  }

  if (!result.data) {
    throw new Error('Failed to update task');
  }

  return result.data;
}

async function deleteTask(id: string): Promise<void> {
  const response = await fetch(`/api/tasks/${id}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to delete task');
  }
}

async function completeTask(id: string): Promise<Task> {
  const response = await fetch(`/api/tasks/${id}/complete`, {
    method: 'POST',
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to complete task');
  }

  const result: ApiResponse<Task> = await response.json();

  if (result.error) {
    throw new Error(result.error.message);
  }

  if (!result.data) {
    throw new Error('Failed to complete task');
  }

  return result.data;
}

/**
 * Hook to fetch all tasks with optional filters
 *
 * @param filters - Optional filters for tasks
 * @param options - Additional React Query options
 */
export function useTasks(
  filters?: TaskFilters,
  options?: Omit<UseQueryOptions<Task[], Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: queryKeys.tasks.list(filters as Record<string, unknown>),
    queryFn: () => fetchTasks(filters),
    ...options,
  });
}

/**
 * Hook to fetch a single task by ID
 *
 * @param id - Task ID
 * @param options - Additional React Query options
 */
export function useTask(
  id: string | undefined,
  options?: Omit<UseQueryOptions<Task, Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: queryKeys.tasks.detail(id ?? ''),
    queryFn: () => fetchTask(id!),
    enabled: !!id,
    ...options,
  });
}

/**
 * Hook to fetch tasks scheduled for today
 *
 * @param options - Additional React Query options
 */
export function useTodayTasks(
  options?: Omit<UseQueryOptions<Task[], Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: queryKeys.tasks.today(),
    queryFn: fetchTodayTasks,
    ...options,
  });
}

/**
 * Hook to create a new task
 *
 * @param options - Additional mutation options
 */
export function useCreateTask(
  options?: UseMutationOptions<Task, Error, CreateTaskRequest>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTask,
    onSuccess: (newTask) => {
      // Invalidate task lists to refetch
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.lists() });

      // If the task is scheduled for today, invalidate today tasks
      if (newTask.scheduled_date) {
        const today = new Date().toISOString().split('T')[0];
        if (newTask.scheduled_date === today) {
          queryClient.invalidateQueries({ queryKey: queryKeys.tasks.today() });
        }
      }

      // If the task is associated with a goal, invalidate that goal
      if (newTask.goal_id) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.goals.detail(newTask.goal_id),
        });
      }
    },
    ...options,
  });
}

/**
 * Context type for update task mutation
 */
interface UpdateTaskContext {
  previousTask: Task | undefined;
}

/**
 * Hook to update a task
 *
 * @param options - Additional mutation options
 */
export function useUpdateTask(
  options?: UseMutationOptions<Task, Error, { id: string; data: UpdateTaskRequest }, UpdateTaskContext>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => updateTask(id, data),
    onMutate: async ({ id, data }): Promise<UpdateTaskContext> => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.tasks.detail(id) });

      // Snapshot previous value
      const previousTask = queryClient.getQueryData<Task>(
        queryKeys.tasks.detail(id)
      );

      // Optimistically update
      if (previousTask) {
        queryClient.setQueryData<Task>(queryKeys.tasks.detail(id), {
          ...previousTask,
          ...data,
          updated_at: new Date().toISOString(),
        });
      }

      return { previousTask };
    },
    onError: (_err, { id }, context) => {
      // Rollback on error
      if (context?.previousTask) {
        queryClient.setQueryData(queryKeys.tasks.detail(id), context.previousTask);
      }
    },
    onSettled: (_data, _error, { id }) => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.today() });
    },
    ...options,
  });
}

/**
 * Context type for delete task mutation
 */
interface DeleteTaskContext {
  previousLists: [readonly unknown[], Task[] | undefined][];
}

/**
 * Hook to delete a task
 *
 * @param options - Additional mutation options
 */
export function useDeleteTask(
  options?: UseMutationOptions<void, Error, string, DeleteTaskContext>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTask,
    onMutate: async (id): Promise<DeleteTaskContext> => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.tasks.lists() });

      // Snapshot previous lists (we may have multiple cached lists with different filters)
      const previousLists = queryClient.getQueriesData<Task[]>({
        queryKey: queryKeys.tasks.lists(),
      });

      // Optimistically remove from all cached lists
      previousLists.forEach(([queryKey]) => {
        queryClient.setQueryData<Task[]>(queryKey, (old) =>
          old?.filter((task) => task.id !== id) ?? []
        );
      });

      return { previousLists };
    },
    onError: (_err, _id, context) => {
      // Rollback on error
      context?.previousLists.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
    },
    ...options,
  });
}

/**
 * Context type for complete task mutation
 */
interface CompleteTaskContext {
  previousTask: Task | undefined;
  previousLists: [readonly unknown[], Task[] | undefined][];
  previousTodayTasks: Task[] | undefined;
}

/**
 * Hook to complete a task with optimistic updates
 *
 * This provides instant UI feedback when marking tasks complete,
 * with automatic rollback if the server request fails.
 *
 * @param options - Additional mutation options
 */
export function useCompleteTask(
  options?: UseMutationOptions<Task, Error, string, CompleteTaskContext>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: completeTask,
    onMutate: async (id): Promise<CompleteTaskContext> => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.tasks.detail(id) });
      await queryClient.cancelQueries({ queryKey: queryKeys.tasks.lists() });
      await queryClient.cancelQueries({ queryKey: queryKeys.tasks.today() });

      // Snapshot the previous value
      const previousTask = queryClient.getQueryData<Task>(
        queryKeys.tasks.detail(id)
      );

      // Snapshot all task lists
      const previousLists = queryClient.getQueriesData<Task[]>({
        queryKey: queryKeys.tasks.lists(),
      });

      // Snapshot today tasks
      const previousTodayTasks = queryClient.getQueryData<Task[]>(
        queryKeys.tasks.today()
      );

      const completedAt = new Date().toISOString();

      // Optimistically update the single task cache
      if (previousTask) {
        queryClient.setQueryData<Task>(queryKeys.tasks.detail(id), {
          ...previousTask,
          completed_at: completedAt,
          updated_at: completedAt,
        });
      }

      // Optimistically update all task lists
      previousLists.forEach(([queryKey]) => {
        queryClient.setQueryData<Task[]>(queryKey, (old) =>
          old?.map((task) =>
            task.id === id
              ? { ...task, completed_at: completedAt, updated_at: completedAt }
              : task
          ) ?? []
        );
      });

      // Optimistically update today tasks
      if (previousTodayTasks) {
        queryClient.setQueryData<Task[]>(queryKeys.tasks.today(), (old) =>
          old?.map((task) =>
            task.id === id
              ? { ...task, completed_at: completedAt, updated_at: completedAt }
              : task
          ) ?? []
        );
      }

      return { previousTask, previousLists, previousTodayTasks };
    },
    onError: (_err, id, context) => {
      // Rollback on error
      if (context?.previousTask) {
        queryClient.setQueryData(queryKeys.tasks.detail(id), context.previousTask);
      }

      context?.previousLists.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });

      if (context?.previousTodayTasks) {
        queryClient.setQueryData(queryKeys.tasks.today(), context.previousTodayTasks);
      }
    },
    onSettled: () => {
      // Always invalidate to ensure consistency
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
    },
    ...options,
  });
}

/**
 * Context type for uncomplete task mutation
 */
interface UncompleteTaskContext {
  previousTask: Task | undefined;
  previousLists: [readonly unknown[], Task[] | undefined][];
}

/**
 * Hook to uncomplete a task (mark as incomplete)
 *
 * @param options - Additional mutation options
 */
export function useUncompleteTask(
  options?: UseMutationOptions<Task, Error, string, UncompleteTaskContext>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      // We need to PATCH the task to set completed_at to null
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed_at: null }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error?.message || 'Failed to uncomplete task');
      }

      const result: ApiResponse<Task> = await response.json();

      if (result.error) {
        throw new Error(result.error.message);
      }

      if (!result.data) {
        throw new Error('Failed to uncomplete task');
      }

      return result.data;
    },
    onMutate: async (id): Promise<UncompleteTaskContext> => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.tasks.detail(id) });

      // Snapshot previous value
      const previousTask = queryClient.getQueryData<Task>(
        queryKeys.tasks.detail(id)
      );

      // Optimistically update
      if (previousTask) {
        queryClient.setQueryData<Task>(queryKeys.tasks.detail(id), {
          ...previousTask,
          completed_at: null,
          updated_at: new Date().toISOString(),
        });
      }

      // Update lists
      const previousLists = queryClient.getQueriesData<Task[]>({
        queryKey: queryKeys.tasks.lists(),
      });

      previousLists.forEach(([queryKey]) => {
        queryClient.setQueryData<Task[]>(queryKey, (old) =>
          old?.map((task) =>
            task.id === id
              ? { ...task, completed_at: null, updated_at: new Date().toISOString() }
              : task
          ) ?? []
        );
      });

      return { previousTask, previousLists };
    },
    onError: (_err, id, context) => {
      if (context?.previousTask) {
        queryClient.setQueryData(queryKeys.tasks.detail(id), context.previousTask);
      }
      context?.previousLists.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
    },
    ...options,
  });
}

/**
 * Hook that provides all task-related queries and mutations
 * Useful when you need access to multiple task operations in one component
 */
export function useTaskOperations() {
  const tasks = useTasks();
  const todayTasks = useTodayTasks();
  const createTaskMutation = useCreateTask();
  const updateTaskMutation = useUpdateTask();
  const deleteTaskMutation = useDeleteTask();
  const completeTaskMutation = useCompleteTask();
  const uncompleteTaskMutation = useUncompleteTask();

  return {
    // Queries
    tasks,
    todayTasks,
    // Mutations
    createTask: createTaskMutation,
    updateTask: updateTaskMutation,
    deleteTask: deleteTaskMutation,
    completeTask: completeTaskMutation,
    uncompleteTask: uncompleteTaskMutation,
    // Helper flags
    isLoading: tasks.isLoading || todayTasks.isLoading,
    isMutating:
      createTaskMutation.isPending ||
      updateTaskMutation.isPending ||
      deleteTaskMutation.isPending ||
      completeTaskMutation.isPending ||
      uncompleteTaskMutation.isPending,
  };
}
