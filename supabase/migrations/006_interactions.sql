-- Contact interactions table
CREATE TABLE public.interactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  contact_id UUID REFERENCES public.contacts(id) ON DELETE CASCADE NOT NULL,

  interaction_type TEXT NOT NULL, -- 'meeting', 'email', 'call', 'message', 'other'
  summary TEXT,
  outcome TEXT,
  follow_up_needed BOOLEAN DEFAULT FALSE,

  interaction_date TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX interactions_contact_id_idx ON public.interactions(contact_id);
CREATE INDEX interactions_date_idx ON public.interactions(interaction_date);
