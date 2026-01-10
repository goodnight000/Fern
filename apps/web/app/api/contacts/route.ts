import { createServerClient } from '@/lib/supabase/server';
import {
  requireAuth,
  parseQuery,
  parseBody,
  paginatedResponse,
  successResponse,
  handleSupabaseError,
  escapeSqlLikePattern,
} from '@/lib/api';
import { secureLogger } from '@/lib/api/secure-logger';
import { ContactQuerySchema, CreateContactSchema } from '@fern/shared';

/**
 * GET /api/contacts
 * List contacts with filtering and pagination
 *
 * Query params:
 * - tags: Filter by tags (comma-separated or array)
 * - include_archived: Include archived contacts (default: false)
 * - search: Search string for name matching
 * - limit: Maximum number of contacts to return (1-100, default: 50)
 * - offset: Number of contacts to skip (default: 0)
 *
 * Returns: { data: Contact[], meta: { limit, offset, total } }
 */
export async function GET(request: Request) {
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  const query = parseQuery(request, ContactQuerySchema);
  if ('error' in query) return query.error;

  const supabase = await createServerClient();

  let dbQuery = supabase
    .from('contacts')
    .select('*', { count: 'exact' })
    .eq('user_id', auth.user.id)
    .order('name', { ascending: true });

  // Filter by tags (array contains)
  if (query.data.tags && query.data.tags.length > 0) {
    dbQuery = dbQuery.contains('tags', query.data.tags);
  }

  // Text search on name
  // Escape special SQL LIKE characters to prevent SQL injection
  if (query.data.search) {
    const escapedSearch = escapeSqlLikePattern(query.data.search);
    dbQuery = dbQuery.ilike('name', `%${escapedSearch}%`);
  }

  // Archived filter
  // Note: contacts table may not have archived_at column
  // If include_archived is false, we exclude archived contacts
  if (!query.data.include_archived) {
    dbQuery = dbQuery.is('archived_at', null);
  }

  // Pagination - use defaults if undefined (schema provides defaults)
  const limit = query.data.limit ?? 50;
  const offset = query.data.offset ?? 0;

  dbQuery = dbQuery.range(offset, offset + limit - 1);

  const { data, error, count } = await dbQuery;
  if (error) {
    secureLogger.databaseError('Error fetching contacts', error);
    return handleSupabaseError(error);
  }

  const meta: { limit: number; offset: number; total?: number } = {
    limit,
    offset,
  };
  if (count !== null) {
    meta.total = count;
  }

  return paginatedResponse(data, meta);
}

/**
 * POST /api/contacts
 * Create a new contact
 *
 * Body: CreateContactSchema
 * - name: Contact name (required)
 * - email: Email address (optional)
 * - phone: Phone number (optional)
 * - company: Company name (optional)
 * - role: Role/title (optional)
 * - notes: Notes about the contact (optional)
 * - how_met: Description of how you met (optional)
 * - met_date: Date when you met (optional, YYYY-MM-DD)
 * - tags: Array of tags (optional)
 *
 * Returns: { data: Contact }
 */
export async function POST(request: Request) {
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  const body = await parseBody(request, CreateContactSchema);
  if ('error' in body) return body.error;

  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from('contacts')
    .insert({
      user_id: auth.user.id,
      name: body.data.name,
      email: body.data.email,
      phone: body.data.phone,
      company: body.data.company,
      role: body.data.role,
      notes: body.data.notes,
      how_met: body.data.how_met,
      met_date: body.data.met_date,
      tags: body.data.tags,
    })
    .select()
    .single();

  if (error) {
    secureLogger.databaseError('Error creating contact', error);
    return handleSupabaseError(error);
  }

  return successResponse(data, 201);
}
