import { createServerClient } from '@/lib/supabase/server';
import {
  requireAuth,
  parseUUID,
  successResponse,
  notFound,
  handleSupabaseError,
} from '@/lib/api';
import { secureLogger } from '@/lib/api/secure-logger';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * POST /api/goals/[id]/complete
 * Mark a goal as completed by setting completed_at
 * Returns: { data: Goal }
 */
export async function POST(_request: Request, { params }: RouteParams) {
  // 1. Check auth
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  // 2. Validate UUID
  const { id } = await params;
  const uuidResult = parseUUID(id);
  if ('error' in uuidResult) return uuidResult.error;

  const supabase = await createServerClient();

  // 3. Verify the goal exists and belongs to the user
  const { data: existingGoal, error: fetchError } = await supabase
    .from('goals')
    .select('id, completed_at')
    .eq('id', uuidResult.id)
    .eq('user_id', auth.user.id)
    .single();

  if (fetchError || !existingGoal) {
    secureLogger.info('Goal not found for completion', {
      goalId: uuidResult.id,
      userId: auth.user.id
    });
    return notFound('Goal');
  }

  // 4. Mark as completed
  const { data, error } = await supabase
    .from('goals')
    .update({
      completed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('id', uuidResult.id)
    .eq('user_id', auth.user.id)
    .select()
    .single();

  if (error) {
    secureLogger.databaseError('Error completing goal', error);
    return handleSupabaseError(error);
  }

  return successResponse(data);
}
