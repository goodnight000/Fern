import { z } from 'zod';
import { createServerClient } from '@/lib/supabase/server';
import {
  requireAuth,
  parseBody,
  parseUUID,
  successResponse,
  notFound,
  handleSupabaseError,
} from '@/lib/api';

const UpdateDomainSchema = z.object({
  name: z.string().min(1).max(100).trim().optional(),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens').optional(),
  description: z.string().max(500).optional().nullable(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  icon: z.string().max(50).optional(),
  priority_weight: z.number().int().min(1).max(10).optional(),
  is_default: z.boolean().optional(),
}).refine(
  (data) => Object.values(data).some((v) => v !== undefined),
  { message: 'At least one field must be provided for update' }
);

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
    .from('domains')
    .select('*')
    .eq('id', idResult.id)
    .eq('user_id', auth.user.id)
    .eq('is_archived', false)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return notFound('Domain');
    return handleSupabaseError(error);
  }

  return successResponse(data);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  const { id } = await params;
  const idResult = parseUUID(id);
  if ('error' in idResult) return idResult.error;

  const body = await parseBody(request, UpdateDomainSchema);
  if ('error' in body) return body.error;

  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from('domains')
    .update({
      ...body.data,
      updated_at: new Date().toISOString(),
    })
    .eq('id', idResult.id)
    .eq('user_id', auth.user.id)
    .eq('is_archived', false)
    .select()
    .single();

  if (error) {
    if (error.code === 'PGRST116') return notFound('Domain');
    return handleSupabaseError(error);
  }

  return successResponse(data);
}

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

  // Soft delete by setting is_archived to true
  const { data, error } = await supabase
    .from('domains')
    .update({
      is_archived: true,
      updated_at: new Date().toISOString(),
    })
    .eq('id', idResult.id)
    .eq('user_id', auth.user.id)
    .eq('is_archived', false)
    .select()
    .single();

  if (error || !data) {
    return notFound('Domain');
  }

  return successResponse({ deleted: true });
}
