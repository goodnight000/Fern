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
import { secureLogger } from '@/lib/api/secure-logger';

/**
 * Schema for creating an interaction
 */
const InteractionSchema = z.object({
  /** Type of interaction */
  interaction_type: z.enum(['meeting', 'email', 'call', 'message', 'other'], {
    errorMap: () => ({
      message: "interaction_type must be 'meeting', 'email', 'call', 'message', or 'other'",
    }),
  }),
  /** Optional notes about the interaction (max 2000 characters) */
  notes: z
    .string()
    .max(2000, { message: 'Notes must be at most 2000 characters' })
    .optional(),
  /** Optional outcome description (max 500 characters) */
  outcome: z
    .string()
    .max(500, { message: 'Outcome must be at most 500 characters' })
    .optional(),
  /** Whether follow-up is needed (default: false) */
  follow_up_needed: z.boolean().optional().default(false),
});

/**
 * POST /api/contacts/[id]/interaction
 * Log an interaction with a contact
 *
 * Body: InteractionSchema
 * - interaction_type: 'meeting' | 'email' | 'call' | 'message' | 'other'
 * - notes: Optional notes about the interaction
 * - outcome: Optional outcome description
 * - follow_up_needed: Whether follow-up is needed (default: false)
 *
 * Side effects:
 * - Updates contact's last_interaction_at to current timestamp
 * - Boosts contact's relationship_strength by 0.1 (max 1.0)
 *
 * Returns: { data: Interaction }
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  const { id } = await params;
  const idResult = parseUUID(id);
  if ('error' in idResult) return idResult.error;

  const body = await parseBody(request, InteractionSchema);
  if ('error' in body) return body.error;

  const supabase = await createServerClient();

  // Verify contact belongs to user and get current relationship strength
  const { data: contact, error: contactError } = await supabase
    .from('contacts')
    .select('id, relationship_strength')
    .eq('id', idResult.id)
    .eq('user_id', auth.user.id)
    .single();

  if (contactError || !contact) {
    return notFound('Contact');
  }

  // Create the interaction record
  const { data: interaction, error: interactionError } = await supabase
    .from('interactions')
    .insert({
      contact_id: idResult.id,
      user_id: auth.user.id,
      interaction_type: body.data.interaction_type,
      notes: body.data.notes,
      outcome: body.data.outcome,
      follow_up_needed: body.data.follow_up_needed,
    })
    .select()
    .single();

  if (interactionError) return handleSupabaseError(interactionError);

  // Update contact's last_interaction_at and boost relationship_strength
  // Relationship strength is capped at 1.0
  const currentStrength = contact.relationship_strength ?? 0;
  const newStrength = Math.min(1, currentStrength + 0.1);

  const { data: updatedContact, error: updateError } = await supabase
    .from('contacts')
    .update({
      last_interaction_at: new Date().toISOString(),
      relationship_strength: newStrength,
    })
    .eq('id', idResult.id)
    .eq('user_id', auth.user.id)
    .select()
    .single();

  if (updateError || !updatedContact) {
    // Return partial success with warning since interaction was created successfully
    secureLogger.error('Failed to update contact after interaction', updateError, {
      contactId: idResult.id,
      userId: auth.user.id
    });
    return successResponse(
      {
        ...interaction,
        warning: 'Interaction created but contact update failed',
      },
      201
    );
  }

  return successResponse(interaction, 201);
}
