import { createServerClient } from '@/lib/supabase/server';
import {
  requireAuth,
  successResponse,
  handleSupabaseError,
} from '@/lib/api';

/**
 * GET /api/tasks/overdue
 * Get overdue tasks (due_date < today, not completed)
 * Uses database function: get_overdue_tasks(user_id)
 * Returns tasks with days_overdue field
 */
export async function GET() {
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  const supabase = await createServerClient();

  const { data, error } = await supabase.rpc('get_overdue_tasks', {
    user_uuid: auth.user.id,
  });

  if (error) return handleSupabaseError(error);

  return successResponse(data ?? []);
}
