-- Goal horizon enum
CREATE TYPE goal_horizon AS ENUM ('yearly', 'monthly', 'weekly', 'daily');

-- Signal classification enum
CREATE TYPE signal_classification AS ENUM ('signal', 'noise', 'unclassified');

-- Goals table (hierarchical)
CREATE TABLE public.goals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  parent_goal_id UUID REFERENCES public.goals(id) ON DELETE SET NULL,
  horizon goal_horizon NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  signal_classification signal_classification DEFAULT 'unclassified',
  signal_confidence DECIMAL(3,2) DEFAULT 0,
  signal_reasoning TEXT,
  target_date DATE,
  completed_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,

  CONSTRAINT title_not_empty CHECK (char_length(title) > 0),
  CONSTRAINT confidence_range CHECK (signal_confidence >= 0 AND signal_confidence <= 1)
);

-- Indexes
CREATE INDEX goals_user_id_idx ON public.goals(user_id);
CREATE INDEX goals_parent_goal_id_idx ON public.goals(parent_goal_id);
CREATE INDEX goals_horizon_idx ON public.goals(horizon);
CREATE INDEX goals_signal_idx ON public.goals(signal_classification);
CREATE INDEX goals_target_date_idx ON public.goals(target_date);

CREATE TRIGGER goals_updated_at
  BEFORE UPDATE ON public.goals
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
