import { createServerClient } from '@/lib/supabase/server';
import {
  requireAuth,
  parseBody,
  parseUUID,
  successResponse,
  notFound,
  handleSupabaseError,
} from '@/lib/api';
import { UpdateContactSchema } from '@fern/shared';

/**
 * GET /api/contacts/[id]
 * Get a single contact by ID
 *
 * Returns: { data: Contact }
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  const { id } = await params;
  const idResult = parseUUID(id);
  if ('error' in idResult) return idResult.error;

  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from('contacts')
    .select('*')
    .eq('id', idResult.id)
    .eq('user_id', auth.user.id)
    .single();

  if (error) return handleSupabaseError(error);
  if (!data) return notFound('Contact');

  return successResponse(data);
}

/**
 * PATCH /api/contacts/[id]
 * Update an existing contact
 *
 * Body: UpdateContactSchema (partial update)
 * - name: Contact name (optional)
 * - email: Email address (optional, nullable)
 * - phone: Phone number (optional)
 * - company: Company name (optional)
 * - role: Role/title (optional)
 * - notes: Notes about the contact (optional)
 * - how_met: Description of how you met (optional)
 * - met_date: Date when you met (optional, nullable)
 * - tags: Array of tags (optional)
 *
 * Returns: { data: Contact }
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  const { id } = await params;
  const idResult = parseUUID(id);
  if ('error' in idResult) return idResult.error;

  const body = await parseBody(request, UpdateContactSchema);
  if ('error' in body) return body.error;

  const supabase = await createServerClient();

  // Build update object with only provided fields
  const updateData: Record<string, unknown> = {};
  if (body.data.name !== undefined) updateData['name'] = body.data.name;
  if (body.data.email !== undefined) updateData['email'] = body.data.email;
  if (body.data.phone !== undefined) updateData['phone'] = body.data.phone;
  if (body.data.company !== undefined) updateData['company'] = body.data.company;
  if (body.data.role !== undefined) updateData['role'] = body.data.role;
  if (body.data.notes !== undefined) updateData['notes'] = body.data.notes;
  if (body.data.how_met !== undefined) updateData['how_met'] = body.data.how_met;
  if (body.data.met_date !== undefined) updateData['met_date'] = body.data.met_date;
  if (body.data.tags !== undefined) updateData['tags'] = body.data.tags;

  const { data, error } = await supabase
    .from('contacts')
    .update(updateData)
    .eq('id', idResult.id)
    .eq('user_id', auth.user.id)
    .select()
    .single();

  if (error) return handleSupabaseError(error);
  if (!data) return notFound('Contact');

  return successResponse(data);
}

/**
 * DELETE /api/contacts/[id]
 * Archive a contact (soft delete)
 *
 * Sets archived_at to current timestamp instead of hard deleting
 *
 * Returns: { data: { deleted: true } }
 */
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  const { id } = await params;
  const idResult = parseUUID(id);
  if ('error' in idResult) return idResult.error;

  const supabase = await createServerClient();

  // Soft delete by setting archived_at
  const { data, error } = await supabase
    .from('contacts')
    .update({ archived_at: new Date().toISOString() })
    .eq('id', idResult.id)
    .eq('user_id', auth.user.id)
    .select()
    .single();

  if (error || !data) {
    return notFound('Contact');
  }

  return successResponse({ deleted: true });
}
