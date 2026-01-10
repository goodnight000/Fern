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
 * GET /api/goals/[id]/hierarchy
 * Get a goal with its parent and children
 * Returns: { data: { goal: Goal, parent: Goal | null, children: Goal[] } }
 */
export async function GET(_request: Request, { params }: RouteParams) {
  // 1. Check auth
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  // 2. Validate UUID
  const { id } = await params;
  const uuidResult = parseUUID(id);
  if ('error' in uuidResult) return uuidResult.error;

  const supabase = await createServerClient();

  // 3. Fetch the goal
  const { data: goal, error: goalError } = await supabase
    .from('goals')
    .select('*')
    .eq('id', uuidResult.id)
    .eq('user_id', auth.user.id)
    .single();

  if (goalError) {
    secureLogger.databaseError('Error fetching goal for hierarchy', goalError);
    return handleSupabaseError(goalError);
  }

  if (!goal) {
    return notFound('Goal');
  }

  // 4. Fetch parent goal if exists
  let parent = null;
  if (goal.parent_goal_id) {
    const { data: parentData, error: parentError } = await supabase
      .from('goals')
      .select('*')
      .eq('id', goal.parent_goal_id)
      .eq('user_id', auth.user.id)
      .single();

    if (parentError) {
      secureLogger.warn('Error fetching parent goal', {
        goalId: uuidResult.id,
        parentGoalId: goal.parent_goal_id,
        userId: auth.user.id
      });
      // Don't fail the request if parent fetch fails, just log it
    } else {
      parent = parentData;
    }
  }

  // 5. Fetch children goals
  const { data: children, error: childrenError } = await supabase
    .from('goals')
    .select('*')
    .eq('parent_goal_id', uuidResult.id)
    .eq('user_id', auth.user.id)
    .is('completed_at', null)
    .order('created_at', { ascending: false });

  if (childrenError) {
    secureLogger.warn('Error fetching children goals', {
      goalId: uuidResult.id,
      userId: auth.user.id
    });
    // Don't fail the request if children fetch fails, just return empty array
  }

  return successResponse({
    goal,
    parent,
    children: children ?? [],
  });
}
