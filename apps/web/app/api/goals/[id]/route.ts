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
import { secureLogger } from '@/lib/api/secure-logger';
import { UpdateGoalSchema } from '@fern/shared';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/goals/[id]
 * Get a single goal by ID
 */
export async function GET(_request: Request, { params }: RouteParams) {
  // 1. Check auth
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  // 2. Validate UUID
  const { id } = await params;
  const uuidResult = parseUUID(id);
  if ('error' in uuidResult) return uuidResult.error;

  // 3. Fetch the goal
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from('goals')
    .select('*')
    .eq('id', uuidResult.id)
    .eq('user_id', auth.user.id)
    .single();

  if (error) {
    secureLogger.databaseError('Error fetching goal', error);
    return handleSupabaseError(error);
  }

  if (!data) {
    return notFound('Goal');
  }

  return successResponse(data);
}

/**
 * PATCH /api/goals/[id]
 * Update an existing goal
 * Body: UpdateGoalSchema
 */
export async function PATCH(request: Request, { params }: RouteParams) {
  // 1. Check auth
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  // 2. Validate UUID
  const { id } = await params;
  const uuidResult = parseUUID(id);
  if ('error' in uuidResult) return uuidResult.error;

  // 3. Parse and validate body
  const body = await parseBody(request, UpdateGoalSchema);
  if ('error' in body) return body.error;

  const supabase = await createServerClient();

  // 4. Verify the goal exists and belongs to the user
  const { data: existingGoal, error: fetchError } = await supabase
    .from('goals')
    .select('id')
    .eq('id', uuidResult.id)
    .eq('user_id', auth.user.id)
    .single();

  if (fetchError || !existingGoal) {
    secureLogger.info('Goal not found for update', {
      goalId: uuidResult.id,
      userId: auth.user.id
    });
    return notFound('Goal');
  }

  // 5. Validate parent_goal_id if provided (must belong to same user and not be self)
  if (body.data.parent_goal_id) {
    if (body.data.parent_goal_id === uuidResult.id) {
      return badRequest('A goal cannot be its own parent');
    }

    const { data: parentGoal, error: parentError } = await supabase
      .from('goals')
      .select('id')
      .eq('id', body.data.parent_goal_id)
      .eq('user_id', auth.user.id)
      .single();

    if (parentError || !parentGoal) {
      secureLogger.warn('Parent goal validation failed during update', {
        parentGoalId: body.data.parent_goal_id,
        goalId: uuidResult.id,
        userId: auth.user.id
      });
      return badRequest('Parent goal not found or does not belong to you');
    }
  }

  // 6. Update the goal
  const { data, error } = await supabase
    .from('goals')
    .update({
      ...body.data,
      updated_at: new Date().toISOString(),
    })
    .eq('id', uuidResult.id)
    .eq('user_id', auth.user.id)
    .select()
    .single();

  if (error) {
    secureLogger.databaseError('Error updating goal', error);
    return handleSupabaseError(error);
  }

  return successResponse(data);
}

/**
 * DELETE /api/goals/[id]
 * Soft delete a goal by setting archived_at
 */
export async function DELETE(_request: Request, { params }: RouteParams) {
  // 1. Check auth
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  // 2. Validate UUID
  const { id } = await params;
  const uuidResult = parseUUID(id);
  if ('error' in uuidResult) return uuidResult.error;

  const supabase = await createServerClient();

  // 3. Soft delete by setting archived_at
  const { data, error } = await supabase
    .from('goals')
    .update({
      archived_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('id', uuidResult.id)
    .eq('user_id', auth.user.id)
    .select()
    .single();

  if (error || !data) {
    return notFound('Goal');
  }

  return successResponse({ deleted: true });
}
