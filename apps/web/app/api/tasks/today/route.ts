import { createServerClient } from '@/lib/supabase/server';
import {
  requireAuth,
  successResponse,
  handleSupabaseError,
} from '@/lib/api';

/**
 * GET /api/tasks/today
 * Get tasks scheduled for today
 * Uses database function: get_today_tasks(user_id)
 * Returns tasks ordered: signal first, then unclassified, then noise
 */
export async function GET() {
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  const supabase = await createServerClient();

  const { data, error } = await supabase.rpc('get_today_tasks', {
    user_uuid: auth.user.id,
  });

  if (error) return handleSupabaseError(error);

  return successResponse(data ?? []);
}
