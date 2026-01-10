/**
 * Goals API functions
 */

import type { GoalHorizon, GoalRow, GoalInsert, GoalUpdate } from './database.types';
import type { ApiResponse, CreateGoalRequest, UpdateGoalRequest } from './api.types';
import { getSupabaseClient } from './client';
import { toApiError } from './helpers';

// Re-export Goal type for convenience
export type Goal = GoalRow;

/**
 * Get all goals for the current user, optionally filtered by horizon
 */
export async function getGoals(horizon?: GoalHorizon): Promise<ApiResponse<Goal[]>> {
  const supabase = getSupabaseClient();

  let query = supabase.from('goals').select('*').order('created_at', { ascending: false });

  if (horizon) {
    query = query.eq('horizon', horizon);
  }

  const { data, error } = await query;

  if (error) {
    return { data: null, error: toApiError(error) };
  }

  return { data: data as Goal[], error: null };
}

/**
 * Get a single goal by ID
 */
export async function getGoalById(id: string): Promise<ApiResponse<Goal>> {
  const supabase = getSupabaseClient();

  const { data, error } = await supabase.from('goals').select('*').eq('id', id).single();

  if (error) {
    return { data: null, error: toApiError(error) };
  }

  return { data: data as Goal, error: null };
}

/**
 * Create a new goal
 */
export async function createGoal(request: CreateGoalRequest): Promise<ApiResponse<Goal>> {
  const supabase = getSupabaseClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      data: null,
      error: {
        code: 'AUTH_REQUIRED',
        message: 'User must be authenticated to create a goal',
      },
    };
  }

  const insertData: GoalInsert = {
    user_id: user.id,
    title: request.title,
    horizon: request.horizon,
    description: request.description ?? null,
    parent_goal_id: request.parent_goal_id ?? null,
    target_date: request.target_date ?? null,
  };

  const { data, error } = await supabase
    .from('goals')
    .insert(insertData as never)
    .select()
    .single();

  if (error) {
    return { data: null, error: toApiError(error) };
  }

  return { data: data as Goal, error: null };
}

/**
 * Update an existing goal
 */
export async function updateGoal(
  id: string,
  request: UpdateGoalRequest
): Promise<ApiResponse<Goal>> {
  const supabase = getSupabaseClient();

  const updateData: GoalUpdate = {
    updated_at: new Date().toISOString(),
  };

  if (request.title !== undefined) {
    updateData.title = request.title;
  }
  if (request.description !== undefined) {
    updateData.description = request.description;
  }
  if (request.target_date !== undefined) {
    updateData.target_date = request.target_date;
  }
  if (request.signal_classification !== undefined) {
    updateData.signal_classification = request.signal_classification;
  }

  const { data, error } = await supabase
    .from('goals')
    .update(updateData as never)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    return { data: null, error: toApiError(error) };
  }

  return { data: data as Goal, error: null };
}

/**
 * Delete a goal
 */
export async function deleteGoal(id: string): Promise<ApiResponse<{ deleted: boolean }>> {
  const supabase = getSupabaseClient();

  const { error } = await supabase.from('goals').delete().eq('id', id);

  if (error) {
    return { data: null, error: toApiError(error) };
  }

  return { data: { deleted: true }, error: null };
}

/**
 * Get the goal hierarchy (parent and children) for a goal
 */
export async function getGoalHierarchy(
  goalId: string
): Promise<ApiResponse<{ goal: Goal; parent: Goal | null; children: Goal[] }>> {
  const supabase = getSupabaseClient();

  // Get the goal
  const { data: goal, error: goalError } = await supabase
    .from('goals')
    .select('*')
    .eq('id', goalId)
    .single();

  if (goalError) {
    return { data: null, error: toApiError(goalError) };
  }

  const typedGoal = goal as Goal;

  // Get parent if exists
  let parent: Goal | null = null;
  if (typedGoal.parent_goal_id) {
    const { data: parentData } = await supabase
      .from('goals')
      .select('*')
      .eq('id', typedGoal.parent_goal_id)
      .single();
    parent = parentData as Goal | null;
  }

  // Get children
  const { data: children, error: childrenError } = await supabase
    .from('goals')
    .select('*')
    .eq('parent_goal_id', goalId)
    .order('created_at', { ascending: false });

  if (childrenError) {
    return { data: null, error: toApiError(childrenError) };
  }

  return {
    data: {
      goal: typedGoal,
      parent,
      children: (children as Goal[]) ?? [],
    },
    error: null,
  };
}

/**
 * Mark a goal as completed
 */
export async function completeGoal(id: string): Promise<ApiResponse<Goal>> {
  const supabase = getSupabaseClient();

  const updateData: GoalUpdate = {
    completed_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('goals')
    .update(updateData as never)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    return { data: null, error: toApiError(error) };
  }

  return { data: data as Goal, error: null };
}
