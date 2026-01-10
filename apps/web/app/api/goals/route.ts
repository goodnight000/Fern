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
import { CreateGoalSchema, GoalQuerySchema } from '@fern/shared';

/**
 * GET /api/goals
 * List goals with filtering and pagination
 * Query params: horizon, signal_classification, parent_goal_id, include_completed, limit, offset
 */
export async function GET(request: Request) {
  // 1. Check auth
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  // 2. Parse and validate query params
  const query = parseQuery(request, GoalQuerySchema);
  if ('error' in query) return query.error;

  // 3. Create Supabase client and build query
  const supabase = await createServerClient();

  let dbQuery = supabase
    .from('goals')
    .select('*', { count: 'exact' })
    .eq('user_id', auth.user.id)
    .order('created_at', { ascending: false });

  // 4. Apply filters
  if (query.data.horizon) {
    dbQuery = dbQuery.eq('horizon', query.data.horizon);
  }

  if (query.data.signal_classification) {
    dbQuery = dbQuery.eq('signal_classification', query.data.signal_classification);
  }

  if (query.data.parent_goal_id) {
    dbQuery = dbQuery.eq('parent_goal_id', query.data.parent_goal_id);
  }

  // Filter out completed/archived goals unless include_completed is true
  if (!query.data.include_completed) {
    dbQuery = dbQuery.is('completed_at', null);
  }

  // 5. Apply pagination (defaults provided by schema)
  const limit = query.data.limit ?? 50;
  const offset = query.data.offset ?? 0;
  dbQuery = dbQuery.range(offset, offset + limit - 1);

  // 6. Execute and return
  const { data, error, count } = await dbQuery;

  if (error) {
    secureLogger.databaseError('Error fetching goals', error);
    return handleSupabaseError(error);
  }

  return paginatedResponse(data ?? [], {
    limit,
    offset,
    ...(count !== null && { total: count }),
  });
}

/**
 * POST /api/goals
 * Create a new goal
 * Body: CreateGoalSchema
 */
export async function POST(request: Request) {
  // 1. Check auth
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  // 2. Parse and validate body
  const body = await parseBody(request, CreateGoalSchema);
  if ('error' in body) return body.error;

  const supabase = await createServerClient();

  // 3. Validate parent_goal_id if provided (must belong to same user)
  if (body.data.parent_goal_id) {
    const { data: parentGoal, error: parentError } = await supabase
      .from('goals')
      .select('id')
      .eq('id', body.data.parent_goal_id)
      .eq('user_id', auth.user.id)
      .single();

    if (parentError || !parentGoal) {
      secureLogger.warn('Parent goal validation failed', {
        parentGoalId: body.data.parent_goal_id,
        userId: auth.user.id
      });
      return badRequest('Parent goal not found or does not belong to you');
    }
  }

  // 4. Insert the new goal
  const { data, error } = await supabase
    .from('goals')
    .insert({
      user_id: auth.user.id,
      ...body.data,
    })
    .select()
    .single();

  if (error) {
    secureLogger.databaseError('Error creating goal', error);
    return handleSupabaseError(error);
  }

  return successResponse(data, 201);
}
