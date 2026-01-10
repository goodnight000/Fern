-- Dependency type enum
CREATE TYPE dependency_type AS ENUM ('blocks', 'enables', 'related');

-- Goal dependencies table
CREATE TABLE public.goal_dependencies (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  goal_id UUID REFERENCES public.goals(id) ON DELETE CASCADE NOT NULL,
  depends_on_goal_id UUID REFERENCES public.goals(id) ON DELETE CASCADE NOT NULL,
  dependency_type dependency_type DEFAULT 'blocks',
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,

  UNIQUE(goal_id, depends_on_goal_id),
  CONSTRAINT no_self_dependency CHECK (goal_id != depends_on_goal_id)
);

-- Indexes
CREATE INDEX goal_dependencies_goal_id_idx ON public.goal_dependencies(goal_id);
CREATE INDEX goal_dependencies_depends_on_idx ON public.goal_dependencies(depends_on_goal_id);
