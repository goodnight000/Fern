-- Domains table (life areas for organizing goals)
CREATE TABLE public.domains (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT,
  color VARCHAR(7) DEFAULT '#2D5A3D', -- Hex color
  icon VARCHAR(50) DEFAULT 'folder',
  priority_weight INTEGER DEFAULT 5 CHECK (priority_weight BETWEEN 1 AND 10),
  is_default BOOLEAN DEFAULT FALSE,
  is_archived BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,

  CONSTRAINT name_not_empty CHECK (char_length(name) > 0),
  CONSTRAINT slug_format CHECK (slug ~ '^[a-z0-9-]+$'),
  UNIQUE(user_id, slug)
);

-- Add domain_id to goals table
ALTER TABLE public.goals ADD COLUMN domain_id UUID REFERENCES public.domains(id) ON DELETE SET NULL;

-- Indexes
CREATE INDEX domains_user_id_idx ON public.domains(user_id);
CREATE INDEX domains_slug_idx ON public.domains(slug);
CREATE INDEX goals_domain_id_idx ON public.goals(domain_id);

-- Trigger
CREATE TRIGGER domains_updated_at
  BEFORE UPDATE ON public.domains
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
