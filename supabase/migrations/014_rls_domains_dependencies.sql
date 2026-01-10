-- Enable RLS on new tables
ALTER TABLE public.domains ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goal_dependencies ENABLE ROW LEVEL SECURITY;

-- Domains policies
CREATE POLICY "Users can view own domains" ON public.domains
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own domains" ON public.domains
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own domains" ON public.domains
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own domains" ON public.domains
  FOR DELETE USING (auth.uid() = user_id);

-- Goal dependencies policies (user must own the goal)
CREATE POLICY "Users can view own goal dependencies" ON public.goal_dependencies
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.goals WHERE id = goal_id AND user_id = auth.uid())
  );

CREATE POLICY "Users can create own goal dependencies" ON public.goal_dependencies
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.goals WHERE id = goal_id AND user_id = auth.uid())
  );

CREATE POLICY "Users can delete own goal dependencies" ON public.goal_dependencies
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.goals WHERE id = goal_id AND user_id = auth.uid())
  );
