import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
  type UseMutationOptions,
} from '@tanstack/react-query';
import type { DailyPlan, ApiResponse } from '@fern/shared';
import { queryKeys } from '@/components/providers';

/**
 * Filters for querying daily plans
 */
export interface DailyPlanFilters {
  from_date?: string;
  to_date?: string;
  accepted?: boolean;
}

/**
 * Create daily plan request
 */
export interface CreateDailyPlanRequest {
  date: string;
  plan_data: {
    signal_tasks: string[];
    noise_tasks: string[];
    focus_block: string | null;
  };
  accepted?: boolean;
}

/**
 * Update daily plan request
 */
export interface UpdateDailyPlanRequest {
  plan_data?: {
    signal_tasks?: string[];
    noise_tasks?: string[];
    focus_block?: string | null;
  };
  accepted?: boolean;
}

/**
 * API helper functions for daily plans
 */

async function fetchDailyPlans(filters?: DailyPlanFilters): Promise<DailyPlan[]> {
  const params = new URLSearchParams();

  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, String(value));
      }
    });
  }

  const url = `/api/daily-plans${params.toString() ? `?${params.toString()}` : ''}`;
  const response = await fetch(url);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to fetch daily plans');
  }

  const result: ApiResponse<DailyPlan[]> = await response.json();

  if (result.error) {
    throw new Error(result.error.message);
  }

  return result.data ?? [];
}

async function fetchDailyPlan(id: string): Promise<DailyPlan> {
  const response = await fetch(`/api/daily-plans/${id}`);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to fetch daily plan');
  }

  const result: ApiResponse<DailyPlan> = await response.json();

  if (result.error) {
    throw new Error(result.error.message);
  }

  if (!result.data) {
    throw new Error('Daily plan not found');
  }

  return result.data;
}

async function fetchDailyPlanByDate(date: string): Promise<DailyPlan | null> {
  const response = await fetch(`/api/daily-plans?date=${encodeURIComponent(date)}`);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to fetch daily plan');
  }

  const result: ApiResponse<DailyPlan[]> = await response.json();

  if (result.error) {
    throw new Error(result.error.message);
  }

  // Return the first plan for this date, or null if none exists
  return result.data?.[0] ?? null;
}

async function createDailyPlan(data: CreateDailyPlanRequest): Promise<DailyPlan> {
  const response = await fetch('/api/daily-plans', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to create daily plan');
  }

  const result: ApiResponse<DailyPlan> = await response.json();

  if (result.error) {
    throw new Error(result.error.message);
  }

  if (!result.data) {
    throw new Error('Failed to create daily plan');
  }

  return result.data;
}

async function updateDailyPlan(
  id: string,
  data: UpdateDailyPlanRequest
): Promise<DailyPlan> {
  const response = await fetch(`/api/daily-plans/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to update daily plan');
  }

  const result: ApiResponse<DailyPlan> = await response.json();

  if (result.error) {
    throw new Error(result.error.message);
  }

  if (!result.data) {
    throw new Error('Failed to update daily plan');
  }

  return result.data;
}

async function deleteDailyPlan(id: string): Promise<void> {
  const response = await fetch(`/api/daily-plans/${id}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to delete daily plan');
  }
}

async function acceptDailyPlan(id: string): Promise<DailyPlan> {
  return updateDailyPlan(id, { accepted: true });
}

/**
 * Hook to fetch all daily plans with optional filters
 *
 * @param filters - Optional filters for daily plans
 * @param options - Additional React Query options
 */
export function useDailyPlans(
  filters?: DailyPlanFilters,
  options?: Omit<UseQueryOptions<DailyPlan[], Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: queryKeys.dailyPlans.list(filters as Record<string, unknown>),
    queryFn: () => fetchDailyPlans(filters),
    ...options,
  });
}

/**
 * Hook to fetch a single daily plan by ID
 *
 * @param id - Daily plan ID
 * @param options - Additional React Query options
 */
export function useDailyPlan(
  id: string | undefined,
  options?: Omit<UseQueryOptions<DailyPlan, Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: queryKeys.dailyPlans.detail(id ?? ''),
    queryFn: () => fetchDailyPlan(id!),
    enabled: !!id,
    ...options,
  });
}

/**
 * Hook to fetch daily plan by date
 *
 * @param date - Date string in YYYY-MM-DD format
 * @param options - Additional React Query options
 */
export function useDailyPlanByDate(
  date: string | undefined,
  options?: Omit<UseQueryOptions<DailyPlan | null, Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: queryKeys.dailyPlans.byDate(date ?? ''),
    queryFn: () => fetchDailyPlanByDate(date!),
    enabled: !!date,
    ...options,
  });
}

/**
 * Hook to fetch today's daily plan
 *
 * @param options - Additional React Query options
 */
export function useTodayPlan(
  options?: Omit<UseQueryOptions<DailyPlan | null, Error>, 'queryKey' | 'queryFn'>
) {
  const today = new Date().toISOString().split('T')[0];
  return useDailyPlanByDate(today, options);
}

/**
 * Hook to create a new daily plan
 *
 * @param options - Additional mutation options
 */
export function useCreateDailyPlan(
  options?: UseMutationOptions<DailyPlan, Error, CreateDailyPlanRequest>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createDailyPlan,
    onSuccess: (newPlan) => {
      // Invalidate daily plan lists
      queryClient.invalidateQueries({ queryKey: queryKeys.dailyPlans.lists() });

      // Set the plan in cache by date
      queryClient.setQueryData(
        queryKeys.dailyPlans.byDate(newPlan.date),
        newPlan
      );

      // Invalidate today's tasks if this is today's plan
      const today = new Date().toISOString().split('T')[0];
      if (newPlan.date === today) {
        queryClient.invalidateQueries({ queryKey: queryKeys.tasks.today() });
      }
    },
    ...options,
  });
}

/**
 * Context type for update daily plan mutation
 */
interface UpdateDailyPlanContext {
  previousPlan: DailyPlan | undefined;
}

/**
 * Hook to update a daily plan
 *
 * @param options - Additional mutation options
 */
export function useUpdateDailyPlan(
  options?: UseMutationOptions<
    DailyPlan,
    Error,
    { id: string; data: UpdateDailyPlanRequest },
    UpdateDailyPlanContext
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => updateDailyPlan(id, data),
    onMutate: async ({ id, data }): Promise<UpdateDailyPlanContext> => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({
        queryKey: queryKeys.dailyPlans.detail(id),
      });

      // Snapshot previous value
      const previousPlan = queryClient.getQueryData<DailyPlan>(
        queryKeys.dailyPlans.detail(id)
      );

      // Optimistically update
      if (previousPlan) {
        const updatedPlan: DailyPlan = {
          ...previousPlan,
          plan_data: data.plan_data
            ? {
                ...previousPlan.plan_data,
                ...data.plan_data,
              }
            : previousPlan.plan_data,
          accepted: data.accepted ?? previousPlan.accepted,
        };

        queryClient.setQueryData(queryKeys.dailyPlans.detail(id), updatedPlan);

        // Also update the byDate cache
        queryClient.setQueryData(
          queryKeys.dailyPlans.byDate(previousPlan.date),
          updatedPlan
        );
      }

      return { previousPlan };
    },
    onError: (_err, { id }, context) => {
      // Rollback on error
      if (context?.previousPlan) {
        queryClient.setQueryData(
          queryKeys.dailyPlans.detail(id),
          context.previousPlan
        );
        queryClient.setQueryData(
          queryKeys.dailyPlans.byDate(context.previousPlan.date),
          context.previousPlan
        );
      }
    },
    onSettled: (_data, _error, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.dailyPlans.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.dailyPlans.lists() });
    },
    ...options,
  });
}

/**
 * Context type for delete daily plan mutation
 */
interface DeleteDailyPlanContext {
  previousLists: [readonly unknown[], DailyPlan[] | undefined][];
  planDate: string | undefined;
}

/**
 * Hook to delete a daily plan
 *
 * @param options - Additional mutation options
 */
export function useDeleteDailyPlan(
  options?: UseMutationOptions<void, Error, string, DeleteDailyPlanContext>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteDailyPlan,
    onMutate: async (id): Promise<DeleteDailyPlanContext> => {
      // Get the plan to find its date before deletion
      const plan = queryClient.getQueryData<DailyPlan>(
        queryKeys.dailyPlans.detail(id)
      );

      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.dailyPlans.lists() });

      // Snapshot previous lists
      const previousLists = queryClient.getQueriesData<DailyPlan[]>({
        queryKey: queryKeys.dailyPlans.lists(),
      });

      // Optimistically remove from all cached lists
      previousLists.forEach(([queryKey]) => {
        queryClient.setQueryData<DailyPlan[]>(queryKey, (old) =>
          old?.filter((p) => p.id !== id) ?? []
        );
      });

      // Clear the byDate cache if we know the date
      if (plan?.date) {
        queryClient.setQueryData(queryKeys.dailyPlans.byDate(plan.date), null);
      }

      return { previousLists, planDate: plan?.date };
    },
    onError: (_err, _id, context) => {
      // Rollback on error
      context?.previousLists.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.dailyPlans.all });
    },
    ...options,
  });
}

/**
 * Context type for accept daily plan mutation
 */
interface AcceptDailyPlanContext {
  previousPlan: DailyPlan | undefined;
}

/**
 * Hook to accept a daily plan
 *
 * @param options - Additional mutation options
 */
export function useAcceptDailyPlan(
  options?: UseMutationOptions<DailyPlan, Error, string, AcceptDailyPlanContext>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: acceptDailyPlan,
    onMutate: async (id): Promise<AcceptDailyPlanContext> => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({
        queryKey: queryKeys.dailyPlans.detail(id),
      });

      // Snapshot previous value
      const previousPlan = queryClient.getQueryData<DailyPlan>(
        queryKeys.dailyPlans.detail(id)
      );

      // Optimistically update
      if (previousPlan) {
        const acceptedPlan = { ...previousPlan, accepted: true };
        queryClient.setQueryData(queryKeys.dailyPlans.detail(id), acceptedPlan);
        queryClient.setQueryData(
          queryKeys.dailyPlans.byDate(previousPlan.date),
          acceptedPlan
        );
      }

      return { previousPlan };
    },
    onError: (_err, id, context) => {
      // Rollback on error
      if (context?.previousPlan) {
        queryClient.setQueryData(
          queryKeys.dailyPlans.detail(id),
          context.previousPlan
        );
        queryClient.setQueryData(
          queryKeys.dailyPlans.byDate(context.previousPlan.date),
          context.previousPlan
        );
      }
    },
    onSettled: (plan) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.dailyPlans.all });

      // Also invalidate tasks since accepting a plan may affect task scheduling
      if (plan) {
        queryClient.invalidateQueries({ queryKey: queryKeys.tasks.today() });
        queryClient.invalidateQueries({ queryKey: queryKeys.tasks.lists() });
      }
    },
    ...options,
  });
}

/**
 * Hook to add a task to a daily plan
 *
 * @param options - Additional mutation options
 */
export function useAddTaskToPlan(
  options?: UseMutationOptions<
    DailyPlan,
    Error,
    { planId: string; taskId: string; isSignal: boolean }
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ planId, taskId, isSignal }) => {
      const plan = await fetchDailyPlan(planId);

      const updatedPlanData = {
        ...plan.plan_data,
        signal_tasks: isSignal
          ? [...plan.plan_data.signal_tasks, taskId]
          : plan.plan_data.signal_tasks,
        noise_tasks: !isSignal
          ? [...plan.plan_data.noise_tasks, taskId]
          : plan.plan_data.noise_tasks,
      };

      return updateDailyPlan(planId, { plan_data: updatedPlanData });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.dailyPlans.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.today() });
    },
    ...options,
  });
}

/**
 * Hook to remove a task from a daily plan
 *
 * @param options - Additional mutation options
 */
export function useRemoveTaskFromPlan(
  options?: UseMutationOptions<DailyPlan, Error, { planId: string; taskId: string }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ planId, taskId }) => {
      const plan = await fetchDailyPlan(planId);

      const updatedPlanData = {
        ...plan.plan_data,
        signal_tasks: plan.plan_data.signal_tasks.filter((id) => id !== taskId),
        noise_tasks: plan.plan_data.noise_tasks.filter((id) => id !== taskId),
      };

      return updateDailyPlan(planId, { plan_data: updatedPlanData });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.dailyPlans.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.today() });
    },
    ...options,
  });
}

/**
 * Hook to set the focus block for a daily plan
 *
 * @param options - Additional mutation options
 */
export function useSetFocusBlock(
  options?: UseMutationOptions<
    DailyPlan,
    Error,
    { planId: string; focusBlock: string | null }
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ planId, focusBlock }) => {
      const plan = await fetchDailyPlan(planId);

      return updateDailyPlan(planId, {
        plan_data: {
          ...plan.plan_data,
          focus_block: focusBlock,
        },
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.dailyPlans.all });
    },
    ...options,
  });
}

/**
 * Hook that provides all daily plan-related queries and mutations
 * Useful when you need access to multiple daily plan operations in one component
 */
export function useDailyPlanOperations() {
  const dailyPlans = useDailyPlans();
  const todayPlan = useTodayPlan();
  const createDailyPlanMutation = useCreateDailyPlan();
  const updateDailyPlanMutation = useUpdateDailyPlan();
  const deleteDailyPlanMutation = useDeleteDailyPlan();
  const acceptDailyPlanMutation = useAcceptDailyPlan();
  const addTaskToPlanMutation = useAddTaskToPlan();
  const removeTaskFromPlanMutation = useRemoveTaskFromPlan();
  const setFocusBlockMutation = useSetFocusBlock();

  return {
    // Queries
    dailyPlans,
    todayPlan,
    // Mutations
    createDailyPlan: createDailyPlanMutation,
    updateDailyPlan: updateDailyPlanMutation,
    deleteDailyPlan: deleteDailyPlanMutation,
    acceptDailyPlan: acceptDailyPlanMutation,
    addTaskToPlan: addTaskToPlanMutation,
    removeTaskFromPlan: removeTaskFromPlanMutation,
    setFocusBlock: setFocusBlockMutation,
    // Helper flags
    isLoading: dailyPlans.isLoading || todayPlan.isLoading,
    isMutating:
      createDailyPlanMutation.isPending ||
      updateDailyPlanMutation.isPending ||
      deleteDailyPlanMutation.isPending ||
      acceptDailyPlanMutation.isPending ||
      addTaskToPlanMutation.isPending ||
      removeTaskFromPlanMutation.isPending ||
      setFocusBlockMutation.isPending,
  };
}

/**
 * Hook to check if today has a plan
 */
export function useHasTodayPlan() {
  const { data: todayPlan, isLoading } = useTodayPlan();
  return {
    hasPlan: !!todayPlan,
    isAccepted: todayPlan?.accepted ?? false,
    isLoading,
    plan: todayPlan,
  };
}
