import { createServerClient } from '@/lib/supabase/server';
import {
  requireAuth,
  parseBody,
  successResponse,
  handleSupabaseError,
  escapeSqlLikePattern,
} from '@/lib/api';
import { SemanticSearchSchema } from '@fern/shared';

/**
 * POST /api/contacts/search
 * Semantic search for contacts
 *
 * Body: SemanticSearchSchema
 * - query: Search query (1-1000 characters)
 * - limit: Maximum number of results (1-20, default: 10)
 * - threshold: Similarity threshold (0-1, default: 0.7)
 *
 * Returns: { data: ContactSearchResult[] }
 *
 * Note: Full semantic search requires embedding generation via OpenAI.
 * Currently falls back to basic text search. When embeddings are available,
 * use the search_contacts_semantic database function.
 */
export async function POST(request: Request) {
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  const body = await parseBody(request, SemanticSearchSchema);
  if ('error' in body) return body.error;

  const supabase = await createServerClient();

  // TODO: In production, generate embedding using OpenAI:
  // const embedding = await generateEmbedding(body.data.query);
  // const { data, error } = await supabase.rpc('search_contacts_semantic', {
  //   query_embedding: embedding,
  //   user_uuid: auth.user.id,
  //   match_threshold: body.data.threshold,
  //   match_count: body.data.limit,
  // });

  // Fallback to basic text search across multiple fields
  // Escape special SQL LIKE characters to prevent SQL injection
  const searchQuery = escapeSqlLikePattern(body.data.query);

  const { data, error } = await supabase
    .from('contacts')
    .select('id, name, email, company, role, tags, relationship_strength, notes')
    .eq('user_id', auth.user.id)
    .is('archived_at', null)
    .or(
      `name.ilike.%${searchQuery}%,` +
      `notes.ilike.%${searchQuery}%,` +
      `company.ilike.%${searchQuery}%,` +
      `role.ilike.%${searchQuery}%,` +
      `email.ilike.%${searchQuery}%`
    )
    .limit(body.data.limit ?? 10);

  if (error) return handleSupabaseError(error);

  // Add similarity score placeholder
  // In production, this would come from vector similarity calculation
  const results = (data ?? []).map((contact) => ({
    ...contact,
    similarity: 0.85, // Placeholder - real implementation uses vector similarity
  }));

  return successResponse(results);
}
