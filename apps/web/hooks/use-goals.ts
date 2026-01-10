import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
  type UseMutationOptions,
} from '@tanstack/react-query';
import type {
  Goal,
  ApiResponse,
  CreateGoalRequest,
  UpdateGoalRequest,
  GoalHorizon,
} from '@fern/shared';
import { queryKeys } from '@/components/providers';

/**
 * Filters for querying goals
 */
export interface GoalFilters {
  horizon?: GoalHorizon;
  parent_goal_id?: string | null;
  completed?: boolean;
}

/**
 * Goal hierarchy response type
 */
export interface GoalHierarchy {
  goal: Goal;
  children: GoalHierarchy[];
  tasks?: { id: string; title: string; completed_at: string | null }[];
}

/**
 * API helper functions for goals
 */

async function fetchGoals(filters?: GoalFilters): Promise<Goal[]> {
  const params = new URLSearchParams();

  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, String(value));
      }
    });
  }

  const url = `/api/goals${params.toString() ? `?${params.toString()}` : ''}`;
  const response = await fetch(url);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to fetch goals');
  }

  const result: ApiResponse<Goal[]> = await response.json();

  if (result.error) {
    throw new Error(result.error.message);
  }

  return result.data ?? [];
}

async function fetchGoal(id: string): Promise<Goal> {
  const response = await fetch(`/api/goals/${id}`);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to fetch goal');
  }

  const result: ApiResponse<Goal> = await response.json();

  if (result.error) {
    throw new Error(result.error.message);
  }

  if (!result.data) {
    throw new Error('Goal not found');
  }

  return result.data;
}

async function fetchGoalHierarchy(id: string): Promise<GoalHierarchy> {
  const response = await fetch(`/api/goals/${id}/hierarchy`);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to fetch goal hierarchy');
  }

  const result: ApiResponse<GoalHierarchy> = await response.json();

  if (result.error) {
    throw new Error(result.error.message);
  }

  if (!result.data) {
    throw new Error('Goal hierarchy not found');
  }

  return result.data;
}

async function createGoal(data: CreateGoalRequest): Promise<Goal> {
  const response = await fetch('/api/goals', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to create goal');
  }

  const result: ApiResponse<Goal> = await response.json();

  if (result.error) {
    throw new Error(result.error.message);
  }

  if (!result.data) {
    throw new Error('Failed to create goal');
  }

  return result.data;
}

async function updateGoal(id: string, data: UpdateGoalRequest): Promise<Goal> {
  const response = await fetch(`/api/goals/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to update goal');
  }

  const result: ApiResponse<Goal> = await response.json();

  if (result.error) {
    throw new Error(result.error.message);
  }

  if (!result.data) {
    throw new Error('Failed to update goal');
  }

  return result.data;
}

async function deleteGoal(id: string): Promise<void> {
  const response = await fetch(`/api/goals/${id}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to delete goal');
  }
}

/**
 * Hook to fetch all goals with optional filters
 *
 * @param filters - Optional filters for goals (horizon, parent_goal_id, completed)
 * @param options - Additional React Query options
 */
export function useGoals(
  filters?: GoalFilters,
  options?: Omit<UseQueryOptions<Goal[], Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: queryKeys.goals.list(filters as Record<string, unknown>),
    queryFn: () => fetchGoals(filters),
    ...options,
  });
}

/**
 * Hook to fetch goals by horizon
 *
 * @param horizon - Goal horizon (yearly, monthly, weekly, daily)
 * @param options - Additional React Query options
 */
export function useGoalsByHorizon(
  horizon: GoalHorizon,
  options?: Omit<UseQueryOptions<Goal[], Error>, 'queryKey' | 'queryFn'>
) {
  return useGoals({ horizon }, options);
}

/**
 * Hook to fetch child goals of a parent goal
 *
 * @param parentGoalId - Parent goal ID
 * @param options - Additional React Query options
 */
export function useChildGoals(
  parentGoalId: string | undefined,
  options?: Omit<UseQueryOptions<Goal[], Error>, 'queryKey' | 'queryFn'>
) {
  return useGoals(
    parentGoalId ? { parent_goal_id: parentGoalId } : undefined,
    {
      enabled: !!parentGoalId,
      ...options,
    }
  );
}

/**
 * Hook to fetch a single goal by ID
 *
 * @param id - Goal ID
 * @param options - Additional React Query options
 */
export function useGoal(
  id: string | undefined,
  options?: Omit<UseQueryOptions<Goal, Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: queryKeys.goals.detail(id ?? ''),
    queryFn: () => fetchGoal(id!),
    enabled: !!id,
    ...options,
  });
}

/**
 * Hook to fetch goal hierarchy (goal with children and tasks)
 *
 * @param id - Goal ID
 * @param options - Additional React Query options
 */
export function useGoalHierarchy(
  id: string | undefined,
  options?: Omit<UseQueryOptions<GoalHierarchy, Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: queryKeys.goals.hierarchy(id ?? ''),
    queryFn: () => fetchGoalHierarchy(id!),
    enabled: !!id,
    ...options,
  });
}

/**
 * Hook to create a new goal
 *
 * @param options - Additional mutation options
 */
export function useCreateGoal(
  options?: UseMutationOptions<Goal, Error, CreateGoalRequest>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createGoal,
    onSuccess: (newGoal) => {
      // Invalidate goal lists to refetch
      queryClient.invalidateQueries({ queryKey: queryKeys.goals.lists() });

      // If this is a child goal, invalidate the parent's hierarchy
      if (newGoal.parent_goal_id) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.goals.hierarchy(newGoal.parent_goal_id),
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.goals.detail(newGoal.parent_goal_id),
        });
      }
    },
    ...options,
  });
}

/**
 * Context type for update goal mutation
 */
interface UpdateGoalContext {
  previousGoal: Goal | undefined;
}

/**
 * Hook to update a goal
 *
 * @param options - Additional mutation options
 */
export function useUpdateGoal(
  options?: UseMutationOptions<Goal, Error, { id: string; data: UpdateGoalRequest }, UpdateGoalContext>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => updateGoal(id, data),
    onMutate: async ({ id, data }): Promise<UpdateGoalContext> => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.goals.detail(id) });

      // Snapshot previous value
      const previousGoal = queryClient.getQueryData<Goal>(
        queryKeys.goals.detail(id)
      );

      // Optimistically update
      if (previousGoal) {
        queryClient.setQueryData<Goal>(queryKeys.goals.detail(id), {
          ...previousGoal,
          ...data,
          updated_at: new Date().toISOString(),
        });
      }

      return { previousGoal };
    },
    onError: (_err, { id }, context) => {
      // Rollback on error
      if (context?.previousGoal) {
        queryClient.setQueryData(queryKeys.goals.detail(id), context.previousGoal);
      }
    },
    onSettled: (_data, _error, { id }) => {
      // Get the goal to check for parent
      const goal = queryClient.getQueryData<Goal>(queryKeys.goals.detail(id));

      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: queryKeys.goals.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.goals.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.goals.hierarchy(id) });

      // If this goal has a parent, invalidate parent's hierarchy
      if (goal?.parent_goal_id) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.goals.hierarchy(goal.parent_goal_id),
        });
      }
    },
    ...options,
  });
}

/**
 * Context type for delete goal mutation
 */
interface DeleteGoalContext {
  previousLists: [readonly unknown[], Goal[] | undefined][];
  parentGoalId: string | null | undefined;
}

/**
 * Hook to delete a goal
 *
 * @param options - Additional mutation options
 */
export function useDeleteGoal(
  options?: UseMutationOptions<void, Error, string, DeleteGoalContext>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteGoal,
    onMutate: async (id): Promise<DeleteGoalContext> => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.goals.lists() });

      // Get the goal to check for parent before deletion
      const goal = queryClient.getQueryData<Goal>(queryKeys.goals.detail(id));

      // Snapshot previous lists
      const previousLists = queryClient.getQueriesData<Goal[]>({
        queryKey: queryKeys.goals.lists(),
      });

      // Optimistically remove from all cached lists
      previousLists.forEach(([queryKey]) => {
        queryClient.setQueryData<Goal[]>(queryKey, (old) =>
          old?.filter((g) => g.id !== id) ?? []
        );
      });

      return { previousLists, parentGoalId: goal?.parent_goal_id };
    },
    onError: (_err, _id, context) => {
      // Rollback on error
      context?.previousLists.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSettled: (_data, _error, _id, context) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.goals.all });

      // If this goal had a parent, invalidate parent's hierarchy
      if (context?.parentGoalId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.goals.hierarchy(context.parentGoalId),
        });
      }

      // Also invalidate tasks since they may have been associated with this goal
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
    },
    ...options,
  });
}

/**
 * Context type for complete goal mutation
 */
interface CompleteGoalContext {
  previousGoal: Goal | undefined;
}

/**
 * Hook to complete a goal
 *
 * @param options - Additional mutation options
 */
export function useCompleteGoal(
  options?: UseMutationOptions<Goal, Error, string, CompleteGoalContext>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/goals/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed_at: new Date().toISOString() }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error?.message || 'Failed to complete goal');
      }

      const result: ApiResponse<Goal> = await response.json();

      if (result.error) {
        throw new Error(result.error.message);
      }

      if (!result.data) {
        throw new Error('Failed to complete goal');
      }

      return result.data;
    },
    onMutate: async (id): Promise<CompleteGoalContext> => {
      await queryClient.cancelQueries({ queryKey: queryKeys.goals.detail(id) });

      const previousGoal = queryClient.getQueryData<Goal>(
        queryKeys.goals.detail(id)
      );

      if (previousGoal) {
        const completedAt = new Date().toISOString();
        queryClient.setQueryData<Goal>(queryKeys.goals.detail(id), {
          ...previousGoal,
          completed_at: completedAt,
          updated_at: completedAt,
        });
      }

      return { previousGoal };
    },
    onError: (_err, id, context) => {
      if (context?.previousGoal) {
        queryClient.setQueryData(queryKeys.goals.detail(id), context.previousGoal);
      }
    },
    onSettled: (goal) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.goals.all });

      if (goal?.parent_goal_id) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.goals.hierarchy(goal.parent_goal_id),
        });
      }
    },
    ...options,
  });
}

/**
 * Hook to uncomplete a goal
 *
 * @param options - Additional mutation options
 */
export function useUncompleteGoal(
  options?: UseMutationOptions<Goal, Error, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/goals/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed_at: null }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error?.message || 'Failed to uncomplete goal');
      }

      const result: ApiResponse<Goal> = await response.json();

      if (result.error) {
        throw new Error(result.error.message);
      }

      if (!result.data) {
        throw new Error('Failed to uncomplete goal');
      }

      return result.data;
    },
    onSettled: (goal) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.goals.all });

      if (goal?.parent_goal_id) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.goals.hierarchy(goal.parent_goal_id),
        });
      }
    },
    ...options,
  });
}

/**
 * Hook that provides all goal-related queries and mutations
 * Useful when you need access to multiple goal operations in one component
 */
export function useGoalOperations() {
  const goals = useGoals();
  const createGoalMutation = useCreateGoal();
  const updateGoalMutation = useUpdateGoal();
  const deleteGoalMutation = useDeleteGoal();
  const completeGoalMutation = useCompleteGoal();
  const uncompleteGoalMutation = useUncompleteGoal();

  return {
    // Queries
    goals,
    // Mutations
    createGoal: createGoalMutation,
    updateGoal: updateGoalMutation,
    deleteGoal: deleteGoalMutation,
    completeGoal: completeGoalMutation,
    uncompleteGoal: uncompleteGoalMutation,
    // Helper flags
    isLoading: goals.isLoading,
    isMutating:
      createGoalMutation.isPending ||
      updateGoalMutation.isPending ||
      deleteGoalMutation.isPending ||
      completeGoalMutation.isPending ||
      uncompleteGoalMutation.isPending,
  };
}

/**
 * Hook to get goals organized by horizon
 * Returns goals grouped by yearly, monthly, weekly, and daily
 */
export function useGoalsByHorizonGroups() {
  const { data: goals, ...rest } = useGoals();

  const groupedGoals = {
    yearly: goals?.filter((g) => g.horizon === 'yearly') ?? [],
    monthly: goals?.filter((g) => g.horizon === 'monthly') ?? [],
    weekly: goals?.filter((g) => g.horizon === 'weekly') ?? [],
    daily: goals?.filter((g) => g.horizon === 'daily') ?? [],
  };

  return {
    ...rest,
    data: groupedGoals,
    goals,
  };
}
