-- Dopamine tag enum
CREATE TYPE dopamine_tag AS ENUM ('rewarding', 'grind', 'quick_win', 'deep_work');

-- Tasks table
CREATE TABLE public.tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  goal_id UUID REFERENCES public.goals(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,

  -- Signal/Noise classification
  signal_classification signal_classification DEFAULT 'unclassified',
  signal_confidence DECIMAL(3,2) DEFAULT 0,
  signal_reasoning TEXT,

  -- Dopamine classification
  dopamine_tag dopamine_tag,
  dopamine_confidence DECIMAL(3,2),

  -- Scheduling (implementation intentions)
  scheduled_date DATE,
  scheduled_time TIME,
  scheduled_context TEXT,

  -- Metadata
  due_date DATE,
  estimated_minutes INTEGER,
  actual_minutes INTEGER,
  completed_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ,

  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,

  CONSTRAINT title_not_empty CHECK (char_length(title) > 0),
  CONSTRAINT confidence_range CHECK (signal_confidence >= 0 AND signal_confidence <= 1),
  CONSTRAINT dopamine_confidence_range CHECK (dopamine_confidence IS NULL OR (dopamine_confidence >= 0 AND dopamine_confidence <= 1)),
  CONSTRAINT positive_minutes CHECK (estimated_minutes IS NULL OR estimated_minutes > 0)
);

-- Indexes
CREATE INDEX tasks_user_id_idx ON public.tasks(user_id);
CREATE INDEX tasks_goal_id_idx ON public.tasks(goal_id);
CREATE INDEX tasks_scheduled_date_idx ON public.tasks(scheduled_date);
CREATE INDEX tasks_due_date_idx ON public.tasks(due_date);
CREATE INDEX tasks_signal_idx ON public.tasks(signal_classification);
CREATE INDEX tasks_completed_idx ON public.tasks(completed_at) WHERE completed_at IS NULL;

CREATE TRIGGER tasks_updated_at
  BEFORE UPDATE ON public.tasks
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
