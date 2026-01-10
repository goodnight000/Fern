import { createServerClient } from '@/lib/supabase/server';
import {
  requireAuth,
  parseBody,
  parseQuery,
  successResponse,
  paginatedResponse,
  handleSupabaseError,
  badRequest,
} from '@/lib/api';
import { secureLogger } from '@/lib/api/secure-logger';
import { CreateTaskSchema, TaskQuerySchema } from '@fern/shared';

/**
 * GET /api/tasks
 * List tasks with filtering and pagination
 */
export async function GET(request: Request) {
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  const query = parseQuery(request, TaskQuerySchema);
  if ('error' in query) return query.error;

  const supabase = await createServerClient();

  let dbQuery = supabase
    .from('tasks')
    .select('*, goal:goals(id, title)', { count: 'exact' })
    .eq('user_id', auth.user.id)
    .is('archived_at', null)
    .order('scheduled_date', { ascending: true, nullsFirst: false })
    .order('created_at', { ascending: false });

  // Apply filters
  if (query.data.goal_id) {
    dbQuery = dbQuery.eq('goal_id', query.data.goal_id);
  }
  if (query.data.scheduled_date) {
    dbQuery = dbQuery.eq('scheduled_date', query.data.scheduled_date);
  }
  if (query.data.signal_classification) {
    dbQuery = dbQuery.eq('signal_classification', query.data.signal_classification);
  }
  if (query.data.dopamine_tag) {
    dbQuery = dbQuery.eq('dopamine_tag', query.data.dopamine_tag);
  }
  if (!query.data.include_completed) {
    dbQuery = dbQuery.is('completed_at', null);
  }

  // Pagination
  const offset = query.data.offset ?? 0;
  const limit = query.data.limit ?? 20;
  dbQuery = dbQuery.range(offset, offset + limit - 1);

  const { data, error, count } = await dbQuery;
  if (error) {
    secureLogger.databaseError('Error fetching tasks', error);
    return handleSupabaseError(error);
  }

  return paginatedResponse(data, {
    limit,
    offset,
    ...(count !== null && { total: count }),
  });
}

/**
 * POST /api/tasks
 * Create a new task
 */
export async function POST(request: Request) {
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  const body = await parseBody(request, CreateTaskSchema);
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
      secureLogger.warn('Task goal validation failed', {
        goalId: body.data.goal_id,
        userId: auth.user.id
      });
      return badRequest('Goal not found or does not belong to user');
    }
  }

  const { data, error } = await supabase
    .from('tasks')
    .insert({
      ...body.data,
      user_id: auth.user.id,
    })
    .select('*, goal:goals(id, title)')
    .single();

  if (error) {
    secureLogger.databaseError('Error creating task', error);
    return handleSupabaseError(error);
  }

  return successResponse(data, 201);
}
