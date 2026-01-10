import { z } from 'zod';
import { createServerClient } from '@/lib/supabase/server';
import { requireAuth, parseBody, successResponse, handleSupabaseError } from '@/lib/api';

const CreateDomainSchema = z.object({
  name: z.string().min(1).max(100).trim(),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
  description: z.string().max(500).optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional().default('#2D5A3D'),
  icon: z.string().max(50).optional().default('folder'),
  priority_weight: z.number().int().min(1).max(10).optional().default(5),
  is_default: z.boolean().optional().default(false),
});

export async function GET() {
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from('domains')
    .select('*')
    .eq('user_id', auth.user.id)
    .eq('is_archived', false)
    .order('priority_weight', { ascending: false })
    .order('name', { ascending: true });

  if (error) return handleSupabaseError(error);

  return successResponse(data);
}

export async function POST(request: Request) {
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  const body = await parseBody(request, CreateDomainSchema);
  if ('error' in body) return body.error;

  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from('domains')
    .insert({
      user_id: auth.user.id,
      ...body.data,
    })
    .select()
    .single();

  if (error) return handleSupabaseError(error);

  return successResponse(data, 201);
}
