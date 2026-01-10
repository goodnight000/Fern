/**
 * Contacts API functions
 */

import type { ContactRow, ContactInsert, ContactUpdate } from './database.types';
import type { ApiResponse, CreateContactRequest, UpdateContactRequest } from './api.types';
import { getSupabaseClient } from './client';
import { toApiError } from './helpers';

// Re-export Contact type for convenience
export type Contact = ContactRow;

/**
 * Get all contacts for the current user
 */
export async function getContacts(): Promise<ApiResponse<Contact[]>> {
  const supabase = getSupabaseClient();

  const { data, error } = await supabase
    .from('contacts')
    .select('*')
    .order('name', { ascending: true });

  if (error) {
    return { data: null, error: toApiError(error) };
  }

  return { data: data as Contact[], error: null };
}

/**
 * Get a single contact by ID
 */
export async function getContactById(id: string): Promise<ApiResponse<Contact>> {
  const supabase = getSupabaseClient();

  const { data, error } = await supabase.from('contacts').select('*').eq('id', id).single();

  if (error) {
    return { data: null, error: toApiError(error) };
  }

  return { data: data as Contact, error: null };
}

/**
 * Create a new contact
 */
export async function createContact(request: CreateContactRequest): Promise<ApiResponse<Contact>> {
  const supabase = getSupabaseClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      data: null,
      error: {
        code: 'AUTH_REQUIRED',
        message: 'User must be authenticated to create a contact',
      },
    };
  }

  const insertData: ContactInsert = {
    user_id: user.id,
    name: request.name,
    email: request.email ?? null,
    phone: request.phone ?? null,
    company: request.company ?? null,
    role: request.role ?? null,
    notes: request.notes ?? null,
    how_met: request.how_met ?? null,
    met_date: request.met_date ?? null,
    tags: request.tags ?? [],
  };

  const { data, error } = await supabase
    .from('contacts')
    .insert(insertData as never)
    .select()
    .single();

  if (error) {
    return { data: null, error: toApiError(error) };
  }

  return { data: data as Contact, error: null };
}

/**
 * Update an existing contact
 */
export async function updateContact(
  id: string,
  request: UpdateContactRequest
): Promise<ApiResponse<Contact>> {
  const supabase = getSupabaseClient();

  const updateData: ContactUpdate = {
    updated_at: new Date().toISOString(),
  };

  if (request.name !== undefined) {
    updateData.name = request.name;
  }
  if (request.email !== undefined) {
    updateData.email = request.email;
  }
  if (request.phone !== undefined) {
    updateData.phone = request.phone;
  }
  if (request.company !== undefined) {
    updateData.company = request.company;
  }
  if (request.role !== undefined) {
    updateData.role = request.role;
  }
  if (request.notes !== undefined) {
    updateData.notes = request.notes;
  }
  if (request.how_met !== undefined) {
    updateData.how_met = request.how_met;
  }
  if (request.met_date !== undefined) {
    updateData.met_date = request.met_date;
  }
  if (request.tags !== undefined) {
    updateData.tags = request.tags;
  }
  if (request.relationship_strength !== undefined) {
    updateData.relationship_strength = request.relationship_strength;
  }

  const { data, error } = await supabase
    .from('contacts')
    .update(updateData as never)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    return { data: null, error: toApiError(error) };
  }

  return { data: data as Contact, error: null };
}

/**
 * Delete a contact
 */
export async function deleteContact(id: string): Promise<ApiResponse<{ deleted: boolean }>> {
  const supabase = getSupabaseClient();

  const { error } = await supabase.from('contacts').delete().eq('id', id);

  if (error) {
    return { data: null, error: toApiError(error) };
  }

  return { data: { deleted: true }, error: null };
}

/**
 * Search contacts by name, email, company, or notes
 */
export async function searchContacts(query: string): Promise<ApiResponse<Contact[]>> {
  const supabase = getSupabaseClient();

  const searchTerm = `%${query}%`;

  const { data, error } = await supabase
    .from('contacts')
    .select('*')
    .or(`name.ilike.${searchTerm},email.ilike.${searchTerm},company.ilike.${searchTerm},notes.ilike.${searchTerm}`)
    .order('relationship_strength', { ascending: false })
    .limit(20);

  if (error) {
    return { data: null, error: toApiError(error) };
  }

  return { data: data as Contact[], error: null };
}

/**
 * Get contacts by tag
 */
export async function getContactsByTag(tag: string): Promise<ApiResponse<Contact[]>> {
  const supabase = getSupabaseClient();

  const { data, error } = await supabase
    .from('contacts')
    .select('*')
    .contains('tags', [tag])
    .order('name', { ascending: true });

  if (error) {
    return { data: null, error: toApiError(error) };
  }

  return { data: data as Contact[], error: null };
}

/**
 * Update the last interaction timestamp for a contact
 */
export async function recordInteraction(id: string): Promise<ApiResponse<Contact>> {
  const supabase = getSupabaseClient();

  const updateData: ContactUpdate = {
    last_interaction_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('contacts')
    .update(updateData as never)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    return { data: null, error: toApiError(error) };
  }

  return { data: data as Contact, error: null };
}

/**
 * Get contacts that haven't been interacted with recently
 */
export async function getStaleContacts(daysThreshold = 30): Promise<ApiResponse<Contact[]>> {
  const supabase = getSupabaseClient();

  const thresholdDate = new Date();
  thresholdDate.setDate(thresholdDate.getDate() - daysThreshold);

  const { data, error } = await supabase
    .from('contacts')
    .select('*')
    .or(`last_interaction_at.lt.${thresholdDate.toISOString()},last_interaction_at.is.null`)
    .order('last_interaction_at', { ascending: true, nullsFirst: true })
    .limit(10);

  if (error) {
    return { data: null, error: toApiError(error) };
  }

  return { data: data as Contact[], error: null };
}
