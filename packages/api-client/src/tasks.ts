/**
 * Tasks API functions
 */

import type { TaskRow, TaskInsert, TaskUpdate } from './database.types';
import type { ApiResponse, CreateTaskRequest, UpdateTaskRequest, TaskFilters } from './api.types';
import { getSupabaseClient } from './client';
import { toApiError } from './helpers';

// Re-export Task type for convenience
export type Task = TaskRow;

/**
 * Get all tasks for the current user with optional filters
 */
export async function getTasks(filters?: TaskFilters): Promise<ApiResponse<Task[]>> {
  const supabase = getSupabaseClient();

  let query = supabase.from('tasks').select('*').order('created_at', { ascending: false });

  if (filters) {
    if (filters.goal_id !== undefined) {
      query = query.eq('goal_id', filters.goal_id);
    }
    if (filters.signal_classification !== undefined) {
      query = query.eq('signal_classification', filters.signal_classification);
    }
    if (filters.dopamine_tag !== undefined) {
      query = query.eq('dopamine_tag', filters.dopamine_tag);
    }
    if (filters.scheduled_date !== undefined) {
      query = query.eq('scheduled_date', filters.scheduled_date);
    }
    if (filters.completed !== undefined) {
      if (filters.completed) {
        query = query.not('completed_at', 'is', null);
      } else {
        query = query.is('completed_at', null);
      }
    }
    if (filters.due_before !== undefined) {
      query = query.lte('due_date', filters.due_before);
    }
    if (filters.due_after !== undefined) {
      query = query.gte('due_date', filters.due_after);
    }
  }

  const { data, error } = await query;

  if (error) {
    return { data: null, error: toApiError(error) };
  }

  return { data: data as Task[], error: null };
}

/**
 * Get a single task by ID
 */
export async function getTaskById(id: string): Promise<ApiResponse<Task>> {
  const supabase = getSupabaseClient();

  const { data, error } = await supabase.from('tasks').select('*').eq('id', id).single();

  if (error) {
    return { data: null, error: toApiError(error) };
  }

  return { data: data as Task, error: null };
}

/**
 * Create a new task
 */
export async function createTask(request: CreateTaskRequest): Promise<ApiResponse<Task>> {
  const supabase = getSupabaseClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      data: null,
      error: {
        code: 'AUTH_REQUIRED',
        message: 'User must be authenticated to create a task',
      },
    };
  }

  const insertData: TaskInsert = {
    user_id: user.id,
    title: request.title,
    description: request.description ?? null,
    goal_id: request.goal_id ?? null,
    due_date: request.due_date ?? null,
    scheduled_date: request.scheduled_date ?? null,
    estimated_minutes: request.estimated_minutes ?? null,
  };

  const { data, error } = await supabase
    .from('tasks')
    .insert(insertData as never)
    .select()
    .single();

  if (error) {
    return { data: null, error: toApiError(error) };
  }

  return { data: data as Task, error: null };
}

/**
 * Update an existing task
 */
export async function updateTask(
  id: string,
  request: UpdateTaskRequest
): Promise<ApiResponse<Task>> {
  const supabase = getSupabaseClient();

  const updateData: TaskUpdate = {
    updated_at: new Date().toISOString(),
  };

  if (request.title !== undefined) {
    updateData.title = request.title;
  }
  if (request.description !== undefined) {
    updateData.description = request.description;
  }
  if (request.goal_id !== undefined) {
    updateData.goal_id = request.goal_id;
  }
  if (request.due_date !== undefined) {
    updateData.due_date = request.due_date;
  }
  if (request.scheduled_date !== undefined) {
    updateData.scheduled_date = request.scheduled_date;
  }
  if (request.scheduled_time !== undefined) {
    updateData.scheduled_time = request.scheduled_time;
  }
  if (request.scheduled_context !== undefined) {
    updateData.scheduled_context = request.scheduled_context;
  }
  if (request.estimated_minutes !== undefined) {
    updateData.estimated_minutes = request.estimated_minutes;
  }
  if (request.signal_classification !== undefined) {
    updateData.signal_classification = request.signal_classification;
  }
  if (request.dopamine_tag !== undefined) {
    updateData.dopamine_tag = request.dopamine_tag;
  }

  const { data, error } = await supabase
    .from('tasks')
    .update(updateData as never)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    return { data: null, error: toApiError(error) };
  }

  return { data: data as Task, error: null };
}

/**
 * Delete a task
 */
export async function deleteTask(id: string): Promise<ApiResponse<{ deleted: boolean }>> {
  const supabase = getSupabaseClient();

  const { error } = await supabase.from('tasks').delete().eq('id', id);

  if (error) {
    return { data: null, error: toApiError(error) };
  }

  return { data: { deleted: true }, error: null };
}

/**
 * Mark a task as completed
 */
export async function completeTask(id: string): Promise<ApiResponse<Task>> {
  const supabase = getSupabaseClient();

  const updateData: TaskUpdate = {
    completed_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('tasks')
    .update(updateData as never)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    return { data: null, error: toApiError(error) };
  }

  return { data: data as Task, error: null };
}

/**
 * Uncomplete a task (remove completion timestamp)
 */
export async function uncompleteTask(id: string): Promise<ApiResponse<Task>> {
  const supabase = getSupabaseClient();

  const updateData: TaskUpdate = {
    completed_at: null,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('tasks')
    .update(updateData as never)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    return { data: null, error: toApiError(error) };
  }

  return { data: data as Task, error: null };
}

/**
 * Get tasks scheduled for today
 */
export async function getTodaysTasks(): Promise<ApiResponse<Task[]>> {
  const today = new Date().toISOString().split('T')[0] ?? '';
  return getTasks({ scheduled_date: today, completed: false });
}

/**
 * Get overdue tasks (due date in the past, not completed)
 */
export async function getOverdueTasks(): Promise<ApiResponse<Task[]>> {
  const supabase = getSupabaseClient();
  const today = new Date().toISOString().split('T')[0] ?? '';

  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .lt('due_date', today)
    .is('completed_at', null)
    .order('due_date', { ascending: true });

  if (error) {
    return { data: null, error: toApiError(error) };
  }

  return { data: data as Task[], error: null };
}
