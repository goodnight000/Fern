-- Daily plans table
CREATE TABLE public.daily_plans (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,

  date DATE NOT NULL,

  -- Plan content
  plan_data JSONB NOT NULL DEFAULT '{}',
  -- Structure: { signal_tasks: string[], noise_tasks: string[], focus_blocks: [...] }

  -- User response
  accepted BOOLEAN,
  accepted_at TIMESTAMPTZ,
  feedback TEXT,

  -- Completion tracking
  completion_rate DECIMAL(3,2),

  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,

  CONSTRAINT unique_user_date UNIQUE (user_id, date)
);

CREATE INDEX daily_plans_user_date_idx ON public.daily_plans(user_id, date);

CREATE TRIGGER daily_plans_updated_at
  BEFORE UPDATE ON public.daily_plans
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
