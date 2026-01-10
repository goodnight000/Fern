import { createServerClient } from '@/lib/supabase/server';
import {
  requireAuth,
  parseUUID,
  successResponse,
  notFound,
  handleSupabaseError,
} from '@/lib/api';

type RouteContext = {
  params: Promise<{ id: string }>;
};

/**
 * POST /api/tasks/[id]/complete
 * Mark a task as completed (sets completed_at)
 */
export async function POST(_request: Request, context: RouteContext) {
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  const { id } = await context.params;
  const parsedId = parseUUID(id);
  if ('error' in parsedId) return parsedId.error;

  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from('tasks')
    .update({ completed_at: new Date().toISOString() })
    .eq('id', parsedId.id)
    .eq('user_id', auth.user.id)
    .is('archived_at', null)
    .select('*, goal:goals(id, title)')
    .single();

  if (error) return handleSupabaseError(error);
  if (!data) return notFound('Task');

  return successResponse(data);
}
