import { createServerClient } from '@/lib/supabase/server';
import { requireAuth, parseBody, parseUUID, successResponse, notFound, handleSupabaseError } from '@/lib/api';
import { AcceptDailyPlanSchema } from '@fern/shared';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  const { id } = await params;
  const idResult = parseUUID(id);
  if ('error' in idResult) return idResult.error;

  const body = await parseBody(request, AcceptDailyPlanSchema);
  if ('error' in body) return body.error;

  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from('daily_plans')
    .update({
      accepted: body.data.accepted,
      updated_at: new Date().toISOString(),
    })
    .eq('id', idResult.id)
    .eq('user_id', auth.user.id)
    .select()
    .single();

  if (error) {
    if (error.code === 'PGRST116') return notFound('Daily plan');
    return handleSupabaseError(error);
  }

  return successResponse(data);
}
