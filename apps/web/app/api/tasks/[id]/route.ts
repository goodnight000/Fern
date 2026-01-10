import { createServerClient } from '@/lib/supabase/server';
import {
  requireAuth,
  parseBody,
  parseUUID,
  successResponse,
  notFound,
  handleSupabaseError,
  badRequest,
} from '@/lib/api';
import { UpdateTaskSchema } from '@fern/shared';

type RouteContext = {
  params: Promise<{ id: string }>;
};

/**
 * GET /api/tasks/[id]
 * Get a single task by ID
 */
export async function GET(_request: Request, context: RouteContext) {
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  const { id } = await context.params;
  const parsedId = parseUUID(id);
  if ('error' in parsedId) return parsedId.error;

  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from('tasks')
    .select('*, goal:goals(id, title)')
    .eq('id', parsedId.id)
    .eq('user_id', auth.user.id)
    .is('archived_at', null)
    .single();

  if (error) return handleSupabaseError(error);
  if (!data) return notFound('Task');

  return successResponse(data);
}

/**
 * PATCH /api/tasks/[id]
 * Update a task
 */
export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  const { id } = await context.params;
  const parsedId = parseUUID(id);
  if ('error' in parsedId) return parsedId.error;

  const body = await parseBody(request, UpdateTaskSchema);
  if ('error' in body) return body.error;

  const supabase = await createServerClient();

  // Validate goal_id belongs to user if provided
  if (body.data.goal_id) {
    const { data: goal, error: goalError } = await supabase
      .from('goals')
      .select('id')
      .eq('id', body.data.goal_id)
      .eq('user_id', auth.user.id)
      .single();

    if (goalError || !goal) {
      return badRequest('Goal not found or does not belong to user');
    }
  }

  const { data, error } = await supabase
    .from('tasks')
    .update(body.data)
    .eq('id', parsedId.id)
    .eq('user_id', auth.user.id)
    .is('archived_at', null)
    .select('*, goal:goals(id, title)')
    .single();

  if (error) return handleSupabaseError(error);
  if (!data) return notFound('Task');

  return successResponse(data);
}

/**
 * DELETE /api/tasks/[id]
 * Soft delete a task (set archived_at)
 */
export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  const { id } = await context.params;
  const parsedId = parseUUID(id);
  if ('error' in parsedId) return parsedId.error;

  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from('tasks')
    .update({ archived_at: new Date().toISOString() })
    .eq('id', parsedId.id)
    .eq('user_id', auth.user.id)
    .is('archived_at', null)
    .select('id')
    .single();

  if (error) return handleSupabaseError(error);
  if (!data) return notFound('Task');

  return successResponse({ deleted: true });
}
