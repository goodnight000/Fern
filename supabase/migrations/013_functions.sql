-- Function to calculate goal progress based on child goals and tasks
CREATE OR REPLACE FUNCTION calculate_goal_progress(goal_uuid UUID)
RETURNS INTEGER AS $$
DECLARE
  child_count INTEGER;
  completed_count INTEGER;
  task_count INTEGER;
  completed_task_count INTEGER;
  total_items INTEGER;
  completed_items INTEGER;
BEGIN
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
$$ LANGUAGE plpgsql;

-- Function to decay relationship strength (run daily via cron)
CREATE OR REPLACE FUNCTION decay_relationship_strength()
RETURNS void AS $$
BEGIN
  UPDATE public.contacts
  SET
    relationship_strength = GREATEST(0.1, relationship_strength * 0.99),
    updated_at = NOW()
  WHERE
    last_interaction_at < NOW() - INTERVAL '7 days'
    AND relationship_strength > 0.1;
END;
$$ LANGUAGE plpgsql;

-- Function to get tasks for today with signal priority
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
) AS $$
BEGIN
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
$$ LANGUAGE plpgsql;

-- Function to get overdue tasks
CREATE OR REPLACE FUNCTION get_overdue_tasks(user_uuid UUID)
RETURNS TABLE (
  id UUID,
  title TEXT,
  due_date DATE,
  signal_classification signal_classification,
  days_overdue INTEGER
) AS $$
BEGIN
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
$$ LANGUAGE plpgsql;
