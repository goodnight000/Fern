import { createServerClient } from '@/lib/supabase/server';
import { requireAuth, parseBody, parseQuery, successResponse, handleSupabaseError } from '@/lib/api';
import { GenerateDailyPlanSchema } from '@fern/shared';
import { z } from 'zod';

const GetDailyPlanQuery = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export async function GET(request: Request) {
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  const query = parseQuery(request, GetDailyPlanQuery);
  if ('error' in query) return query.error;

  const date = query.data.date || new Date().toISOString().split('T')[0];

  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from('daily_plans')
    .select('*')
    .eq('user_id', auth.user.id)
    .eq('date', date)
    .single();

  // If no plan exists, return null (not an error)
  if (error && error.code === 'PGRST116') {
    return successResponse(null);
  }
  if (error) return handleSupabaseError(error);

  return successResponse(data);
}

export async function POST(request: Request) {
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  const body = await parseBody(request, GenerateDailyPlanSchema);
  if ('error' in body) return body.error;

  const date = body.data.date || new Date().toISOString().split('T')[0];

  const supabase = await createServerClient();

  // Check for existing plan
  const { data: existingPlan } = await supabase
    .from('daily_plans')
    .select('id')
    .eq('user_id', auth.user.id)
    .eq('date', date)
    .single();

  if (existingPlan && !body.data.regenerate) {
    // Return existing plan
    const { data: plan } = await supabase
      .from('daily_plans')
      .select('*')
      .eq('id', existingPlan.id)
      .single();
    return successResponse(plan);
  }

  // Get today's tasks for the plan
  const { data: tasks } = await supabase
    .from('tasks')
    .select('id, title, signal_classification, dopamine_tag, estimated_minutes')
    .eq('user_id', auth.user.id)
    .eq('scheduled_date', date)
    .is('completed_at', null)
    .is('archived_at', null)
    .order('signal_classification')
    .order('created_at');

  // Separate signal from noise
  const signalTasks = tasks?.filter(t => t.signal_classification === 'signal').map(t => t.id) || [];
  const noiseTasks = tasks?.filter(t => t.signal_classification !== 'signal').map(t => t.id) || [];

  const planData = {
    signal_tasks: signalTasks,
    noise_tasks: noiseTasks,
    focus_block: signalTasks[0] || null,
  };

  if (existingPlan) {
    // Update existing
    const { data: updatedPlan, error } = await supabase
      .from('daily_plans')
      .update({
        plan_data: planData,
        accepted: false,
        updated_at: new Date().toISOString(),
      })
      .eq('id', existingPlan.id)
      .select()
      .single();

    if (error) return handleSupabaseError(error);
    return successResponse(updatedPlan);
  }

  // Create new plan
  const { data: newPlan, error } = await supabase
    .from('daily_plans')
    .insert({
      user_id: auth.user.id,
      date,
      plan_data: planData,
      accepted: false,
    })
    .select()
    .single();

  if (error) return handleSupabaseError(error);
  return successResponse(newPlan, 201);
}
