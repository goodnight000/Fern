-- Agent actions audit log
CREATE TABLE public.agent_actions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,

  -- Action details
  action_type TEXT NOT NULL, -- 'create_task', 'update_task', 'complete_task', 'create_goal', etc.
  entity_type TEXT NOT NULL, -- 'task', 'goal', 'contact', etc.
  entity_id UUID,

  -- Full payload for rollback
  payload JSONB NOT NULL,
  previous_state JSONB, -- For updates/deletes

  -- Confidence and confirmation
  confidence DECIMAL(3,2) NOT NULL,
  confirmed_by_user BOOLEAN DEFAULT FALSE,
  auto_executed BOOLEAN DEFAULT FALSE,

  -- Rollback tracking
  rolled_back BOOLEAN DEFAULT FALSE,
  rolled_back_at TIMESTAMPTZ,
  rollback_reason TEXT,

  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,

  CONSTRAINT confidence_range CHECK (confidence >= 0 AND confidence <= 1)
);

CREATE INDEX agent_actions_user_id_idx ON public.agent_actions(user_id);
CREATE INDEX agent_actions_entity_idx ON public.agent_actions(entity_type, entity_id);
CREATE INDEX agent_actions_created_at_idx ON public.agent_actions(created_at);
