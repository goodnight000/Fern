-- Migration: 015_function_security.sql
-- Purpose: Fix security issues in database functions (Issue M-3)
--
-- Security Model:
-- - All functions use SECURITY INVOKER (the safer default) which means functions
--   execute with the permissions of the calling user, not the function owner.
-- - Functions that accept a user_uuid parameter validate that it matches the
--   authenticated user (auth.uid()) to prevent unauthorized data access.
-- - This ensures Row Level Security (RLS) policies are respected and users
--   cannot query data belonging to other users.

-- ============================================================================
-- Function: get_today_tasks
-- ============================================================================
-- Returns tasks scheduled for today for the authenticated user.
-- Validates that the requesting user can only access their own tasks.
CREATE OR REPLACE FUNCTION get_today_tasks(user_uuid UUID)
RETURNS TABLE (
  id UUID,
  title TEXT,
  description TEXT,
  signal_classification signal_classification,
  dopamine_tag dopamine_tag,
  scheduled_time TIME,
  estimated_minutes INTEGER,
  goal_id UUID,
  goal_title TEXT
)
LANGUAGE plpgsql
SECURITY INVOKER  -- Execute with caller's permissions, respecting RLS
AS $$
BEGIN
  -- Security check: Ensure user can only query their own data
  IF user_uuid != auth.uid() THEN
    RAISE EXCEPTION 'Access denied: cannot query other users data';
  END IF;

  RETURN QUERY
  SELECT
    t.id,
    t.title,
    t.description,
    t.signal_classification,
    t.dopamine_tag,
    t.scheduled_time,
    t.estimated_minutes,
    t.goal_id,
    g.title as goal_title
  FROM public.tasks t
  LEFT JOIN public.goals g ON t.goal_id = g.id
  WHERE t.user_id = user_uuid
    AND t.scheduled_date = CURRENT_DATE
    AND t.completed_at IS NULL
    AND t.archived_at IS NULL
  ORDER BY
    CASE t.signal_classification
      WHEN 'signal' THEN 0
      WHEN 'unclassified' THEN 1
      WHEN 'noise' THEN 2
    END,
    t.scheduled_time NULLS LAST,
    t.created_at;
END;
$$;

COMMENT ON FUNCTION get_today_tasks(UUID) IS
'Returns tasks scheduled for today for the specified user.
Security: INVOKER mode with explicit user validation to prevent unauthorized access.';

-- ============================================================================
-- Function: get_overdue_tasks
-- ============================================================================
-- Returns overdue tasks for the authenticated user.
-- Validates that the requesting user can only access their own tasks.
CREATE OR REPLACE FUNCTION get_overdue_tasks(user_uuid UUID)
RETURNS TABLE (
  id UUID,
  title TEXT,
  due_date DATE,
  signal_classification signal_classification,
  days_overdue INTEGER
)
LANGUAGE plpgsql
SECURITY INVOKER  -- Execute with caller's permissions, respecting RLS
AS $$
BEGIN
  -- Security check: Ensure user can only query their own data
  IF user_uuid != auth.uid() THEN
    RAISE EXCEPTION 'Access denied: cannot query other users data';
  END IF;

  RETURN QUERY
  SELECT
    t.id,
    t.title,
    t.due_date,
    t.signal_classification,
    (CURRENT_DATE - t.due_date)::INTEGER as days_overdue
  FROM public.tasks t
  WHERE t.user_id = user_uuid
    AND t.due_date < CURRENT_DATE
    AND t.completed_at IS NULL
    AND t.archived_at IS NULL
  ORDER BY t.due_date, t.signal_classification;
END;
$$;

COMMENT ON FUNCTION get_overdue_tasks(UUID) IS
'Returns overdue tasks for the specified user with days overdue count.
Security: INVOKER mode with explicit user validation to prevent unauthorized access.';

-- ============================================================================
-- Function: calculate_goal_progress
-- ============================================================================
-- Calculates progress percentage for a goal based on child goals and tasks.
-- This function operates on a goal_uuid rather than user_uuid, so we validate
-- ownership by checking the goal belongs to the authenticated user.
CREATE OR REPLACE FUNCTION calculate_goal_progress(goal_uuid UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY INVOKER  -- Execute with caller's permissions, respecting RLS
AS $$
DECLARE
  goal_owner_id UUID;
  child_count INTEGER;
  completed_count INTEGER;
  task_count INTEGER;
  completed_task_count INTEGER;
  total_items INTEGER;
  completed_items INTEGER;
BEGIN
  -- Security check: Verify the goal belongs to the authenticated user
  SELECT user_id INTO goal_owner_id
  FROM public.goals
  WHERE id = goal_uuid;

  IF goal_owner_id IS NULL THEN
    RAISE EXCEPTION 'Goal not found: %', goal_uuid;
  END IF;

  IF goal_owner_id != auth.uid() THEN
    RAISE EXCEPTION 'Access denied: cannot calculate progress for other users goals';
  END IF;

  -- Count child goals
  SELECT COUNT(*), COUNT(*) FILTER (WHERE completed_at IS NOT NULL)
  INTO child_count, completed_count
  FROM public.goals
  WHERE parent_goal_id = goal_uuid AND archived_at IS NULL;

  -- Count tasks
  SELECT COUNT(*), COUNT(*) FILTER (WHERE completed_at IS NOT NULL)
  INTO task_count, completed_task_count
  FROM public.tasks
  WHERE goal_id = goal_uuid AND archived_at IS NULL;

  total_items := child_count + task_count;
  completed_items := completed_count + completed_task_count;

  IF total_items = 0 THEN
    RETURN 0;
  END IF;

  RETURN ROUND((completed_items::DECIMAL / total_items) * 100);
END;
$$;

COMMENT ON FUNCTION calculate_goal_progress(UUID) IS
'Calculates progress percentage for a goal based on completed child goals and tasks.
Security: INVOKER mode with goal ownership validation to prevent unauthorized access.';

-- ============================================================================
-- Function: decay_relationship_strength
-- ============================================================================
-- Decays relationship strength for contacts that haven't been interacted with.
-- This is a maintenance function intended to be run by a scheduled job (cron).
--
-- Security Note: This function updates all contacts across all users, so it
-- should only be executed by a trusted service role (e.g., via pg_cron or
-- a backend service with appropriate permissions). The SECURITY INVOKER
-- setting ensures it cannot be abused by regular users since they only have
-- access to their own contacts via RLS policies.
CREATE OR REPLACE FUNCTION decay_relationship_strength()
RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER  -- Execute with caller's permissions, respecting RLS
AS $$
BEGIN
  -- Note: When called by a regular user, RLS policies will limit this
  -- to only their own contacts. When called by a service role with
  -- bypassed RLS, it will affect all contacts as intended for the cron job.
  UPDATE public.contacts
  SET
    relationship_strength = GREATEST(0.1, relationship_strength * 0.99),
    updated_at = NOW()
  WHERE
    last_interaction_at < NOW() - INTERVAL '7 days'
    AND relationship_strength > 0.1;
END;
$$;

COMMENT ON FUNCTION decay_relationship_strength() IS
'Decays relationship strength for contacts without recent interactions.
Intended for scheduled execution via cron job with service role permissions.
Security: INVOKER mode ensures regular users can only affect their own contacts via RLS.';

-- ============================================================================
-- Grant execute permissions to authenticated users
-- ============================================================================
-- These grants ensure authenticated users can call these functions.
-- The security checks within each function prevent unauthorized data access.
GRANT EXECUTE ON FUNCTION get_today_tasks(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION get_overdue_tasks(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION calculate_goal_progress(UUID) TO authenticated;
-- decay_relationship_strength is intentionally NOT granted to authenticated users
-- as it should only be called by service roles via scheduled jobs
GRANT EXECUTE ON FUNCTION decay_relationship_strength() TO service_role;
