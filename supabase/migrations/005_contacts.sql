-- Contacts table (relationship database)
CREATE TABLE public.contacts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,

  -- Basic info
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  company TEXT,
  role TEXT,
  linkedin_url TEXT,

  -- Relationship context
  notes TEXT,
  how_met TEXT,
  met_date DATE,
  tags TEXT[] DEFAULT '{}',

  -- Vector embedding for semantic search
  embedding vector(1536),

  -- Relationship health
  relationship_strength DECIMAL(3,2) DEFAULT 0.5,
  last_interaction_at TIMESTAMPTZ,
  next_followup_at DATE,

  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,

  CONSTRAINT name_not_empty CHECK (char_length(name) > 0),
  CONSTRAINT strength_range CHECK (relationship_strength >= 0 AND relationship_strength <= 1)
);

-- Indexes
CREATE INDEX contacts_user_id_idx ON public.contacts(user_id);
CREATE INDEX contacts_tags_idx ON public.contacts USING GIN(tags);
CREATE INDEX contacts_embedding_idx ON public.contacts USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
CREATE INDEX contacts_name_trgm_idx ON public.contacts USING GIN(name gin_trgm_ops);

CREATE TRIGGER contacts_updated_at
  BEFORE UPDATE ON public.contacts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Function for semantic contact search
CREATE OR REPLACE FUNCTION public.search_contacts_semantic(
  p_user_id UUID,
  p_embedding vector(1536),
  p_limit INTEGER DEFAULT 10
)
RETURNS TABLE (
  id UUID,
  name TEXT,
  company TEXT,
  role TEXT,
  notes TEXT,
  tags TEXT[],
  similarity FLOAT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    c.id,
    c.name,
    c.company,
    c.role,
    c.notes,
    c.tags,
    1 - (c.embedding <=> p_embedding) AS similarity
  FROM public.contacts c
  WHERE c.user_id = p_user_id
    AND c.embedding IS NOT NULL
  ORDER BY c.embedding <=> p_embedding
  LIMIT p_limit;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
