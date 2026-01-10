/**
 * Integration tests for Contacts API
 *
 * Tests the following endpoints:
 * - GET/POST /api/contacts
 * - GET/PATCH/DELETE /api/contacts/[id]
 * - POST /api/contacts/search (semantic search)
 * - POST /api/contacts/[id]/interaction
 *
 * Test coverage:
 * 1. CRUD operations (create, read, update, delete)
 * 2. Semantic search with various queries
 * 3. Interaction logging and relationship strength updates
 * 4. Filtering by tags, search query, and archived status
 * 5. Row-Level Security (RLS) - users can only access their own contacts
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { GET as getContacts, POST as createContact } from '@/app/api/contacts/route';
import {
  GET as getContactById,
  PATCH as updateContact,
  DELETE as deleteContact,
} from '@/app/api/contacts/[id]/route';
import { POST as searchContacts } from '@/app/api/contacts/search/route';
import { POST as createInteraction } from '@/app/api/contacts/[id]/interaction/route';
import { createServerClient } from '@/lib/supabase/server';

// Mock Supabase server client
vi.mock('@/lib/supabase/server');

// Mock authentication (using valid UUIDs)
const mockUser = {
  id: '123e4567-e89b-12d3-a456-426614174001',
  email: 'test@example.com',
  aud: 'authenticated',
  role: 'authenticated',
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
};

const otherUser = {
  id: '223e4567-e89b-12d3-a456-426614174001',
  email: 'other@example.com',
  aud: 'authenticated',
  role: 'authenticated',
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
};

// Sample contact data (using valid UUIDs)
const sampleContact = {
  id: '123e4567-e89b-12d3-a456-426614174000',
  user_id: '123e4567-e89b-12d3-a456-426614174001',
  name: 'John Doe',
  email: 'john@example.com',
  phone: '+1234567890',
  company: 'Acme Corp',
  role: 'Software Engineer',
  notes: 'Met at conference',
  how_met: 'TechConf 2024',
  met_date: '2024-01-15',
  tags: ['tech', 'conference'],
  relationship_strength: 0.5,
  last_interaction_at: '2024-01-15T10:00:00Z',
  archived_at: null,
  created_at: '2024-01-15T10:00:00Z',
  updated_at: '2024-01-15T10:00:00Z',
};

const sampleContact2 = {
  id: '223e4567-e89b-12d3-a456-426614174000',
  user_id: '123e4567-e89b-12d3-a456-426614174001',
  name: 'Jane Smith',
  email: 'jane@example.com',
  phone: null,
  company: 'Tech Inc',
  role: 'Product Manager',
  notes: 'Great insights on product development',
  how_met: 'LinkedIn',
  met_date: '2024-02-01',
  tags: ['tech', 'product'],
  relationship_strength: 0.7,
  last_interaction_at: '2024-02-10T15:00:00Z',
  archived_at: null,
  created_at: '2024-02-01T10:00:00Z',
  updated_at: '2024-02-10T15:00:00Z',
};

const archivedContact = {
  id: '323e4567-e89b-12d3-a456-426614174000',
  user_id: '123e4567-e89b-12d3-a456-426614174001',
  name: 'Archived Person',
  email: 'archived@example.com',
  phone: null,
  company: null,
  role: null,
  notes: null,
  how_met: null,
  met_date: null,
  tags: [],
  relationship_strength: 0.3,
  last_interaction_at: '2024-01-01T10:00:00Z',
  archived_at: '2024-03-01T10:00:00Z',
  created_at: '2024-01-01T10:00:00Z',
  updated_at: '2024-03-01T10:00:00Z',
};

const sampleInteraction = {
  id: '423e4567-e89b-12d3-a456-426614174000',
  contact_id: '123e4567-e89b-12d3-a456-426614174000',
  interaction_type: 'meeting',
  notes: 'Discussed project collaboration',
  outcome: 'Agreed to follow up next week',
  follow_up_needed: true,
  created_at: '2024-03-15T14:00:00Z',
};

// Helper to create mock Supabase client
function createMockSupabaseClient(currentUser = mockUser) {
  const mockClient = {
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: currentUser },
        error: null,
      }),
    },
    from: vi.fn(),
    rpc: vi.fn(),
  };

  return mockClient;
}

// Helper to create mock query builder
function createMockQueryBuilder(returnData: any, count?: number | null) {
  const builder = {
    select: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    is: vi.fn().mockReturnThis(),
    or: vi.fn().mockReturnThis(),
    contains: vi.fn().mockReturnThis(),
    ilike: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    range: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({ data: returnData, error: null }),
    maybeSingle: vi.fn().mockResolvedValue({ data: returnData, error: null }),
  };

  // Add count support for paginated queries
  if (count !== undefined) {
    (builder as any).then = (callback: any) =>
      callback({ data: returnData, error: null, count });
  }

  return builder;
}

// Helper to create request with JSON body
function createRequestWithBody(body: any, url = 'http://localhost:3000/api/contacts') {
  return new Request(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

// Helper to create GET request with query params
function createGetRequest(params: Record<string, string> = {}) {
  const url = new URL('http://localhost:3000/api/contacts');
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });
  return new Request(url.toString());
}

describe('Contacts API - CRUD Operations', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/contacts - Create Contact', () => {
    it('should create a new contact with all fields', async () => {
      const mockClient = createMockSupabaseClient();
      const mockBuilder = createMockQueryBuilder(sampleContact);

      mockClient.from.mockReturnValue(mockBuilder);
      vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

      const request = createRequestWithBody({
        name: 'John Doe',
        email: 'john@example.com',
        phone: '+1234567890',
        company: 'Acme Corp',
        role: 'Software Engineer',
        notes: 'Met at conference',
        how_met: 'TechConf 2024',
        met_date: '2024-01-15',
        tags: ['tech', 'conference'],
      });

      const response = await createContact(request);
      const json = await response.json();

      expect(response.status).toBe(201);
      expect(json.data).toEqual(sampleContact);
      expect(mockClient.from).toHaveBeenCalledWith('contacts');
      expect(mockBuilder.insert).toHaveBeenCalledWith({
        user_id: mockUser.id,
        name: 'John Doe',
        email: 'john@example.com',
        phone: '+1234567890',
        company: 'Acme Corp',
        role: 'Software Engineer',
        notes: 'Met at conference',
        how_met: 'TechConf 2024',
        met_date: '2024-01-15',
        tags: ['tech', 'conference'],
      });
    });

    it('should create a contact with only required fields', async () => {
      const minimalContact = {
        ...sampleContact,
        email: null,
        phone: null,
        company: null,
        role: null,
        notes: null,
        how_met: null,
        met_date: null,
        tags: [],
      };

      const mockClient = createMockSupabaseClient();
      const mockBuilder = createMockQueryBuilder(minimalContact);

      mockClient.from.mockReturnValue(mockBuilder);
      vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

      const request = createRequestWithBody({ name: 'John Doe' });
      const response = await createContact(request);
      const json = await response.json();

      expect(response.status).toBe(201);
      expect(json.data.name).toBe('John Doe');
    });

    it('should reject request without name', async () => {
      const mockClient = createMockSupabaseClient();
      vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

      const request = createRequestWithBody({ email: 'john@example.com' });
      const response = await createContact(request);
      const json = await response.json();

      expect(response.status).toBe(400);
      expect(json.error).toBeDefined();
      expect(json.error.code).toBe('VALIDATION_ERROR');
    });

    it('should reject request with invalid email', async () => {
      const mockClient = createMockSupabaseClient();
      vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

      const request = createRequestWithBody({
        name: 'John Doe',
        email: 'invalid-email',
      });
      const response = await createContact(request);
      const json = await response.json();

      expect(response.status).toBe(400);
      expect(json.error.code).toBe('VALIDATION_ERROR');
    });

    it('should trim whitespace from name', async () => {
      const mockClient = createMockSupabaseClient();
      const mockBuilder = createMockQueryBuilder(sampleContact);

      mockClient.from.mockReturnValue(mockBuilder);
      vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

      const request = createRequestWithBody({ name: '  John Doe  ' });
      await createContact(request);

      expect(mockBuilder.insert).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'John Doe' })
      );
    });

    it('should require authentication', async () => {
      const mockClient = createMockSupabaseClient();
      mockClient.auth.getUser.mockResolvedValue({
        data: { user: null },
        error: { message: 'Not authenticated' } as any,
      });
      vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

      const request = createRequestWithBody({ name: 'John Doe' });
      const response = await createContact(request);
      const json = await response.json();

      expect(response.status).toBe(401);
      expect(json.error.code).toBe('UNAUTHORIZED');
    });
  });

  describe('GET /api/contacts - List Contacts', () => {
    it('should return paginated list of contacts', async () => {
      const mockClient = createMockSupabaseClient();
      const contacts = [sampleContact, sampleContact2];

      const mockBuilder = {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        order: vi.fn().mockReturnThis(),
        is: vi.fn().mockReturnThis(),
        range: vi.fn().mockResolvedValue({
          data: contacts,
          error: null,
          count: 2,
        }),
      };

      mockClient.from.mockReturnValue(mockBuilder);
      vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

      const request = createGetRequest();
      const response = await getContacts(request);
      const json = await response.json();

      expect(response.status).toBe(200);
      expect(json.data).toEqual(contacts);
      expect(json.meta).toEqual({ limit: 50, offset: 0, total: 2 });
      expect(mockBuilder.eq).toHaveBeenCalledWith('user_id', mockUser.id);
    });

    it('should filter contacts by tags', async () => {
      const mockClient = createMockSupabaseClient();
      const mockBuilder = {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        order: vi.fn().mockReturnThis(),
        is: vi.fn().mockReturnThis(),
        contains: vi.fn().mockReturnThis(),
        range: vi.fn().mockResolvedValue({
          data: [sampleContact],
          error: null,
          count: 1,
        }),
      };

      mockClient.from.mockReturnValue(mockBuilder);
      vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

      const request = createGetRequest({ tags: 'tech,conference' });
      const response = await getContacts(request);
      const json = await response.json();

      expect(response.status).toBe(200);
      expect(mockBuilder.contains).toHaveBeenCalledWith('tags', ['tech', 'conference']);
      expect(json.data).toEqual([sampleContact]);
    });

    it('should filter contacts by search query', async () => {
      const mockClient = createMockSupabaseClient();
      const mockBuilder = {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        order: vi.fn().mockReturnThis(),
        is: vi.fn().mockReturnThis(),
        ilike: vi.fn().mockReturnThis(),
        range: vi.fn().mockResolvedValue({
          data: [sampleContact],
          error: null,
          count: 1,
        }),
      };

      mockClient.from.mockReturnValue(mockBuilder);
      vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

      const request = createGetRequest({ search: 'John' });
      const response = await getContacts(request);
      const json = await response.json();

      expect(response.status).toBe(200);
      expect(mockBuilder.ilike).toHaveBeenCalledWith('name', '%John%');
    });

    it('should exclude archived contacts by default', async () => {
      const mockClient = createMockSupabaseClient();
      const mockBuilder = {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        order: vi.fn().mockReturnThis(),
        is: vi.fn().mockReturnThis(),
        range: vi.fn().mockResolvedValue({
          data: [sampleContact, sampleContact2],
          error: null,
          count: 2,
        }),
      };

      mockClient.from.mockReturnValue(mockBuilder);
      vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

      const request = createGetRequest();
      await getContacts(request);

      expect(mockBuilder.is).toHaveBeenCalledWith('archived_at', null);
    });

    it('should include archived contacts when requested', async () => {
      const mockClient = createMockSupabaseClient();
      const mockBuilder = {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        order: vi.fn().mockReturnThis(),
        is: vi.fn().mockReturnThis(),
        range: vi.fn().mockResolvedValue({
          data: [sampleContact, sampleContact2, archivedContact],
          error: null,
          count: 3,
        }),
      };

      mockClient.from.mockReturnValue(mockBuilder);
      vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

      const request = createGetRequest({ include_archived: 'true' });
      const response = await getContacts(request);
      const json = await response.json();

      expect(response.status).toBe(200);
      expect(mockBuilder.is).not.toHaveBeenCalledWith('archived_at', null);
    });

    it('should respect limit and offset parameters', async () => {
      const mockClient = createMockSupabaseClient();
      const mockBuilder = {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        order: vi.fn().mockReturnThis(),
        is: vi.fn().mockReturnThis(),
        range: vi.fn().mockResolvedValue({
          data: [sampleContact2],
          error: null,
          count: 2,
        }),
      };

      mockClient.from.mockReturnValue(mockBuilder);
      vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

      const request = createGetRequest({ limit: '1', offset: '1' });
      const response = await getContacts(request);
      const json = await response.json();

      expect(response.status).toBe(200);
      expect(mockBuilder.range).toHaveBeenCalledWith(1, 1);
      expect(json.meta).toEqual({ limit: 1, offset: 1, total: 2 });
    });

    it('should only return contacts for authenticated user', async () => {
      const mockClient = createMockSupabaseClient();
      const mockBuilder = {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        order: vi.fn().mockReturnThis(),
        is: vi.fn().mockReturnThis(),
        range: vi.fn().mockResolvedValue({
          data: [sampleContact],
          error: null,
          count: 1,
        }),
      };

      mockClient.from.mockReturnValue(mockBuilder);
      vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

      const request = createGetRequest();
      await getContacts(request);

      expect(mockBuilder.eq).toHaveBeenCalledWith('user_id', mockUser.id);
    });
  });

  describe('GET /api/contacts/[id] - Get Contact by ID', () => {
    it('should return contact by ID', async () => {
      const mockClient = createMockSupabaseClient();
      const mockBuilder = createMockQueryBuilder(sampleContact);

      mockClient.from.mockReturnValue(mockBuilder);
      vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

      const request = new Request('http://localhost:3000/api/contacts/123e4567-e89b-12d3-a456-426614174000');
      const params = Promise.resolve({ id: '123e4567-e89b-12d3-a456-426614174000' });
      const response = await getContactById(request, { params });
      const json = await response.json();

      expect(response.status).toBe(200);
      expect(json.data).toEqual(sampleContact);
      expect(mockBuilder.eq).toHaveBeenCalledWith('id', '123e4567-e89b-12d3-a456-426614174000');
      expect(mockBuilder.eq).toHaveBeenCalledWith('user_id', mockUser.id);
    });

    it('should return 404 for non-existent contact', async () => {
      const mockClient = createMockSupabaseClient();
      const mockBuilder = createMockQueryBuilder(null);

      mockClient.from.mockReturnValue(mockBuilder);
      vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

      const request = new Request('http://localhost:3000/api/contacts/999e4567-e89b-12d3-a456-426614174000');
      const params = Promise.resolve({ id: '999e4567-e89b-12d3-a456-426614174000' });
      const response = await getContactById(request, { params });
      const json = await response.json();

      expect(response.status).toBe(404);
      expect(json.error.code).toBe('NOT_FOUND');
    });

    it('should return 400 for invalid UUID', async () => {
      const mockClient = createMockSupabaseClient();
      vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

      const request = new Request('http://localhost:3000/api/contacts/invalid-uuid');
      const params = Promise.resolve({ id: 'invalid-uuid' });
      const response = await getContactById(request, { params });
      const json = await response.json();

      expect(response.status).toBe(400);
      expect(json.error.code).toBe('BAD_REQUEST');
    });

    it('should not return contacts from other users (RLS)', async () => {
      const otherUserContact = { ...sampleContact, user_id: 'user-456' };
      const mockClient = createMockSupabaseClient();
      const mockBuilder = createMockQueryBuilder(null);

      mockClient.from.mockReturnValue(mockBuilder);
      vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

      const request = new Request('http://localhost:3000/api/contacts/123e4567-e89b-12d3-a456-426614174000');
      const params = Promise.resolve({ id: '123e4567-e89b-12d3-a456-426614174000' });
      const response = await getContactById(request, { params });
      const json = await response.json();

      expect(response.status).toBe(404);
      expect(mockBuilder.eq).toHaveBeenCalledWith('user_id', mockUser.id);
    });
  });

  describe('PATCH /api/contacts/[id] - Update Contact', () => {
    it('should update contact fields', async () => {
      const updatedContact = { ...sampleContact, name: 'John Smith', role: 'Senior Engineer' };
      const mockClient = createMockSupabaseClient();
      const mockBuilder = createMockQueryBuilder(updatedContact);

      mockClient.from.mockReturnValue(mockBuilder);
      vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

      const request = createRequestWithBody(
        { name: 'John Smith', role: 'Senior Engineer' },
        'http://localhost:3000/api/contacts/123e4567-e89b-12d3-a456-426614174000'
      );
      const params = Promise.resolve({ id: '123e4567-e89b-12d3-a456-426614174000' });
      const response = await updateContact(request, { params });
      const json = await response.json();

      expect(response.status).toBe(200);
      expect(json.data.name).toBe('John Smith');
      expect(json.data.role).toBe('Senior Engineer');
      expect(mockBuilder.update).toHaveBeenCalledWith({
        name: 'John Smith',
        role: 'Senior Engineer',
      });
      expect(mockBuilder.eq).toHaveBeenCalledWith('user_id', mockUser.id);
    });

    it('should update only provided fields (partial update)', async () => {
      const updatedContact = { ...sampleContact, email: 'newemail@example.com' };
      const mockClient = createMockSupabaseClient();
      const mockBuilder = createMockQueryBuilder(updatedContact);

      mockClient.from.mockReturnValue(mockBuilder);
      vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

      const request = createRequestWithBody(
        { email: 'newemail@example.com' },
        'http://localhost:3000/api/contacts/123e4567-e89b-12d3-a456-426614174000'
      );
      const params = Promise.resolve({ id: '123e4567-e89b-12d3-a456-426614174000' });
      const response = await updateContact(request, { params });
      const json = await response.json();

      expect(response.status).toBe(200);
      expect(mockBuilder.update).toHaveBeenCalledWith({ email: 'newemail@example.com' });
    });

    it('should allow setting fields to null', async () => {
      const updatedContact = { ...sampleContact, email: null, met_date: null };
      const mockClient = createMockSupabaseClient();
      const mockBuilder = createMockQueryBuilder(updatedContact);

      mockClient.from.mockReturnValue(mockBuilder);
      vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

      const request = createRequestWithBody(
        { email: null, met_date: null },
        'http://localhost:3000/api/contacts/123e4567-e89b-12d3-a456-426614174000'
      );
      const params = Promise.resolve({ id: '123e4567-e89b-12d3-a456-426614174000' });
      const response = await updateContact(request, { params });
      const json = await response.json();

      expect(response.status).toBe(200);
      expect(mockBuilder.update).toHaveBeenCalledWith({
        email: null,
        met_date: null,
      });
    });

    it('should return 404 for non-existent contact', async () => {
      const mockClient = createMockSupabaseClient();
      const mockBuilder = createMockQueryBuilder(null);

      mockClient.from.mockReturnValue(mockBuilder);
      vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

      const request = createRequestWithBody(
        { name: 'New Name' },
        'http://localhost:3000/api/contacts/999e4567-e89b-12d3-a456-426614174000'
      );
      const params = Promise.resolve({ id: '999e4567-e89b-12d3-a456-426614174000' });
      const response = await updateContact(request, { params });
      const json = await response.json();

      expect(response.status).toBe(404);
      expect(json.error.code).toBe('NOT_FOUND');
    });

    it('should not update contacts from other users (RLS)', async () => {
      const mockClient = createMockSupabaseClient();
      const mockBuilder = createMockQueryBuilder(null);

      mockClient.from.mockReturnValue(mockBuilder);
      vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

      const request = createRequestWithBody(
        { name: 'Hacked Name' },
        'http://localhost:3000/api/contacts/123e4567-e89b-12d3-a456-426614174000'
      );
      const params = Promise.resolve({ id: '123e4567-e89b-12d3-a456-426614174000' });
      const response = await updateContact(request, { params });

      expect(mockBuilder.eq).toHaveBeenCalledWith('user_id', mockUser.id);
    });
  });

  describe('DELETE /api/contacts/[id] - Delete Contact (Soft Delete)', () => {
    it('should soft delete contact by setting archived_at', async () => {
      const mockClient = createMockSupabaseClient();

      // Create a chain that properly handles both .eq() calls and .select().single()
      const deletedContactData = {
        ...sampleContact,
        archived_at: expect.any(String),
      };
      const mockBuilder = {
        update: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        select: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({ data: deletedContactData, error: null }),
      };

      mockClient.from.mockReturnValue(mockBuilder as any);
      vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

      const request = new Request('http://localhost:3000/api/contacts/123e4567-e89b-12d3-a456-426614174000', {
        method: 'DELETE',
      });
      const params = Promise.resolve({ id: '123e4567-e89b-12d3-a456-426614174000' });
      const response = await deleteContact(request, { params });
      const json = await response.json();

      expect(response.status).toBe(200);
      expect(json.data.deleted).toBe(true);
      expect(mockBuilder.update).toHaveBeenCalledWith({
        archived_at: expect.any(String),
      });
      expect(mockBuilder.eq).toHaveBeenCalledWith('id', '123e4567-e89b-12d3-a456-426614174000');
      expect(mockBuilder.eq).toHaveBeenCalledWith('user_id', mockUser.id);
    });

    it('should return 400 for invalid UUID', async () => {
      const mockClient = createMockSupabaseClient();
      vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

      const request = new Request('http://localhost:3000/api/contacts/invalid-uuid', {
        method: 'DELETE',
      });
      const params = Promise.resolve({ id: 'invalid-uuid' });
      const response = await deleteContact(request, { params });
      const json = await response.json();

      expect(response.status).toBe(400);
      expect(json.error.code).toBe('BAD_REQUEST');
    });

    it('should not delete contacts from other users (RLS)', async () => {
      const mockClient = createMockSupabaseClient();

      // Create a chain that properly handles both .eq() calls and .select().single()
      const deletedContactData = {
        ...sampleContact,
        archived_at: expect.any(String),
      };
      const mockBuilder = {
        update: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        select: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({ data: deletedContactData, error: null }),
      };

      mockClient.from.mockReturnValue(mockBuilder as any);
      vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

      const request = new Request('http://localhost:3000/api/contacts/123e4567-e89b-12d3-a456-426614174000', {
        method: 'DELETE',
      });
      const params = Promise.resolve({ id: '123e4567-e89b-12d3-a456-426614174000' });
      await deleteContact(request, { params });

      expect(mockBuilder.eq).toHaveBeenCalledWith('user_id', mockUser.id);
    });
  });
});

describe('Contacts API - Semantic Search', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should perform semantic search with query parameter', async () => {
    const mockClient = createMockSupabaseClient();
    const mockBuilder = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      is: vi.fn().mockReturnThis(),
      or: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue({
        data: [sampleContact],
        error: null,
      }),
    };

    mockClient.from.mockReturnValue(mockBuilder);
    vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

    const request = createRequestWithBody(
      { query: 'software engineer' },
      'http://localhost:3000/api/contacts/search'
    );
    const response = await searchContacts(request);
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.data).toHaveLength(1);
    expect(json.data[0]).toHaveProperty('similarity');
    expect(mockBuilder.eq).toHaveBeenCalledWith('user_id', mockUser.id);
  });

  it('should escape special characters in search query', async () => {
    const mockClient = createMockSupabaseClient();
    const mockBuilder = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      is: vi.fn().mockReturnThis(),
      or: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue({
        data: [],
        error: null,
      }),
    };

    mockClient.from.mockReturnValue(mockBuilder);
    vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

    const request = createRequestWithBody(
      { query: '50% discount_offer' },
      'http://localhost:3000/api/contacts/search'
    );
    const response = await searchContacts(request);

    expect(response.status).toBe(200);
    // The search should escape % and _ characters to \\% and \\_
    expect(mockBuilder.or).toHaveBeenCalledWith(
      expect.stringContaining('50\\% discount\\_offer')
    );
  });

  it('should respect limit parameter', async () => {
    const mockClient = createMockSupabaseClient();
    const mockBuilder = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      is: vi.fn().mockReturnThis(),
      or: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue({
        data: [sampleContact, sampleContact2],
        error: null,
      }),
    };

    mockClient.from.mockReturnValue(mockBuilder);
    vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

    const request = createRequestWithBody(
      { query: 'tech', limit: 5 },
      'http://localhost:3000/api/contacts/search'
    );
    const response = await searchContacts(request);
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(mockBuilder.limit).toHaveBeenCalledWith(5);
  });

  it('should use default limit of 10 when not specified', async () => {
    const mockClient = createMockSupabaseClient();
    const mockBuilder = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      is: vi.fn().mockReturnThis(),
      or: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue({
        data: [],
        error: null,
      }),
    };

    mockClient.from.mockReturnValue(mockBuilder);
    vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

    const request = createRequestWithBody(
      { query: 'test' },
      'http://localhost:3000/api/contacts/search'
    );
    await searchContacts(request);

    expect(mockBuilder.limit).toHaveBeenCalledWith(10);
  });

  it('should exclude archived contacts from search', async () => {
    const mockClient = createMockSupabaseClient();
    const mockBuilder = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      is: vi.fn().mockReturnThis(),
      or: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue({
        data: [sampleContact],
        error: null,
      }),
    };

    mockClient.from.mockReturnValue(mockBuilder);
    vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

    const request = createRequestWithBody(
      { query: 'person' },
      'http://localhost:3000/api/contacts/search'
    );
    await searchContacts(request);

    expect(mockBuilder.is).toHaveBeenCalledWith('archived_at', null);
  });

  it('should return empty results for no matches', async () => {
    const mockClient = createMockSupabaseClient();
    const mockBuilder = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      is: vi.fn().mockReturnThis(),
      or: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue({
        data: [],
        error: null,
      }),
    };

    mockClient.from.mockReturnValue(mockBuilder);
    vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

    const request = createRequestWithBody(
      { query: 'nonexistent search term' },
      'http://localhost:3000/api/contacts/search'
    );
    const response = await searchContacts(request);
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.data).toEqual([]);
  });

  it('should validate query length (1-1000 characters)', async () => {
    const mockClient = createMockSupabaseClient();
    vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

    // Empty query
    const emptyRequest = createRequestWithBody(
      { query: '' },
      'http://localhost:3000/api/contacts/search'
    );
    const emptyResponse = await searchContacts(emptyRequest);
    const emptyJson = await emptyResponse.json();

    expect(emptyResponse.status).toBe(400);
    expect(emptyJson.error.code).toBe('VALIDATION_ERROR');

    // Too long query
    const longQuery = 'a'.repeat(1001);
    const longRequest = createRequestWithBody(
      { query: longQuery },
      'http://localhost:3000/api/contacts/search'
    );
    const longResponse = await searchContacts(longRequest);
    const longJson = await longResponse.json();

    expect(longResponse.status).toBe(400);
    expect(longJson.error.code).toBe('VALIDATION_ERROR');
  });

  it('should only search contacts for authenticated user (RLS)', async () => {
    const mockClient = createMockSupabaseClient();
    const mockBuilder = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      is: vi.fn().mockReturnThis(),
      or: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue({
        data: [sampleContact],
        error: null,
      }),
    };

    mockClient.from.mockReturnValue(mockBuilder);
    vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

    const request = createRequestWithBody(
      { query: 'test' },
      'http://localhost:3000/api/contacts/search'
    );
    await searchContacts(request);

    expect(mockBuilder.eq).toHaveBeenCalledWith('user_id', mockUser.id);
  });
});

describe('Contacts API - Interaction Logging', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should create interaction and update relationship strength', async () => {
    const mockClient = createMockSupabaseClient();

    // Mock contact retrieval
    const contactBuilder = createMockQueryBuilder(sampleContact);

    // Mock interaction creation
    const interactionBuilder = createMockQueryBuilder(sampleInteraction);

    // Mock contact update
    const updatedContactData = {
      ...sampleContact,
      last_interaction_at: expect.any(String),
      relationship_strength: 0.6,
    };
    const updateBuilder = {
      update: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: updatedContactData, error: null }),
    };

    let callCount = 0;
    mockClient.from.mockImplementation((table: string) => {
      if (table === 'contacts') {
        if (callCount === 0) {
          callCount++;
          return contactBuilder;
        }
        return updateBuilder;
      }
      return interactionBuilder;
    });

    vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

    const request = createRequestWithBody(
      {
        interaction_type: 'meeting',
        notes: 'Discussed project collaboration',
        outcome: 'Agreed to follow up next week',
        follow_up_needed: true,
      },
      'http://localhost:3000/api/contacts/123e4567-e89b-12d3-a456-426614174000/interaction'
    );
    const params = Promise.resolve({ id: '123e4567-e89b-12d3-a456-426614174000' });
    const response = await createInteraction(request, { params });
    const json = await response.json();

    expect(response.status).toBe(201);
    expect(json.data).toEqual(sampleInteraction);

    // Verify relationship strength was updated (0.5 + 0.1 = 0.6)
    expect(updateBuilder.update).toHaveBeenCalledWith({
      last_interaction_at: expect.any(String),
      relationship_strength: 0.6,
    });
  });

  it('should cap relationship strength at 1.0', async () => {
    const highStrengthContact = { ...sampleContact, relationship_strength: 0.95 };
    const mockClient = createMockSupabaseClient();

    const contactBuilder = createMockQueryBuilder(highStrengthContact);
    const interactionBuilder = createMockQueryBuilder(sampleInteraction);
    const updatedContactData = {
      ...highStrengthContact,
      last_interaction_at: expect.any(String),
      relationship_strength: 1.0,
    };
    const updateBuilder = {
      update: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: updatedContactData, error: null }),
    };

    let callCount = 0;
    mockClient.from.mockImplementation((table: string) => {
      if (table === 'contacts') {
        if (callCount === 0) {
          callCount++;
          return contactBuilder;
        }
        return updateBuilder;
      }
      return interactionBuilder;
    });

    vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

    const request = createRequestWithBody(
      { interaction_type: 'meeting' },
      'http://localhost:3000/api/contacts/123e4567-e89b-12d3-a456-426614174000/interaction'
    );
    const params = Promise.resolve({ id: '123e4567-e89b-12d3-a456-426614174000' });
    await createInteraction(request, { params });

    // Should be capped at 1.0 (not 1.05)
    expect(updateBuilder.update).toHaveBeenCalledWith({
      last_interaction_at: expect.any(String),
      relationship_strength: 1.0,
    });
  });

  it('should handle contact with null relationship strength', async () => {
    const nullStrengthContact = { ...sampleContact, relationship_strength: null };
    const mockClient = createMockSupabaseClient();

    const contactBuilder = createMockQueryBuilder(nullStrengthContact);
    const interactionBuilder = createMockQueryBuilder(sampleInteraction);
    const updatedContactData = {
      ...nullStrengthContact,
      last_interaction_at: expect.any(String),
      relationship_strength: 0.1,
    };
    const updateBuilder = {
      update: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: updatedContactData, error: null }),
    };

    let callCount = 0;
    mockClient.from.mockImplementation((table: string) => {
      if (table === 'contacts') {
        if (callCount === 0) {
          callCount++;
          return contactBuilder;
        }
        return updateBuilder;
      }
      return interactionBuilder;
    });

    vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

    const request = createRequestWithBody(
      { interaction_type: 'email' },
      'http://localhost:3000/api/contacts/123e4567-e89b-12d3-a456-426614174000/interaction'
    );
    const params = Promise.resolve({ id: '123e4567-e89b-12d3-a456-426614174000' });
    await createInteraction(request, { params });

    // Should treat null as 0 and add 0.1
    expect(updateBuilder.update).toHaveBeenCalledWith({
      last_interaction_at: expect.any(String),
      relationship_strength: 0.1,
    });
  });

  it('should validate interaction type', async () => {
    const mockClient = createMockSupabaseClient();
    vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

    const request = createRequestWithBody(
      { interaction_type: 'invalid_type' },
      'http://localhost:3000/api/contacts/123e4567-e89b-12d3-a456-426614174000/interaction'
    );
    const params = Promise.resolve({ id: '123e4567-e89b-12d3-a456-426614174000' });
    const response = await createInteraction(request, { params });
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.error.code).toBe('VALIDATION_ERROR');
  });

  it('should accept all valid interaction types', async () => {
    const mockClient = createMockSupabaseClient();
    const validTypes = ['meeting', 'email', 'call', 'message', 'other'];

    for (const type of validTypes) {
      vi.clearAllMocks();

      const contactBuilder = createMockQueryBuilder(sampleContact);
      const interactionBuilder = createMockQueryBuilder({ ...sampleInteraction, interaction_type: type });
      const updatedContactData = {
        ...sampleContact,
        last_interaction_at: expect.any(String),
        relationship_strength: 0.6,
      };
      const updateBuilder = {
        update: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        select: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({ data: updatedContactData, error: null }),
      };

      let callCount = 0;
      mockClient.from.mockImplementation((table: string) => {
        if (table === 'contacts') {
          if (callCount === 0) {
            callCount++;
            return contactBuilder;
          }
          return updateBuilder;
        }
        return interactionBuilder;
      });

      vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

      const request = createRequestWithBody(
        { interaction_type: type },
        'http://localhost:3000/api/contacts/123e4567-e89b-12d3-a456-426614174000/interaction'
      );
      const params = Promise.resolve({ id: '123e4567-e89b-12d3-a456-426614174000' });
      const response = await createInteraction(request, { params });

      expect(response.status).toBe(201);
    }
  });

  it('should return 404 for non-existent contact', async () => {
    const mockClient = createMockSupabaseClient();
    const contactBuilder = createMockQueryBuilder(null);

    mockClient.from.mockReturnValue(contactBuilder);
    vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

    const request = createRequestWithBody(
      { interaction_type: 'meeting' },
      'http://localhost:3000/api/contacts/999e4567-e89b-12d3-a456-426614174000/interaction'
    );
    const params = Promise.resolve({ id: '999e4567-e89b-12d3-a456-426614174000' });
    const response = await createInteraction(request, { params });
    const json = await response.json();

    expect(response.status).toBe(404);
    expect(json.error.code).toBe('NOT_FOUND');
  });

  it('should not create interaction for other users contacts (RLS)', async () => {
    const mockClient = createMockSupabaseClient();
    const contactBuilder = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: null, error: null }),
    };

    mockClient.from.mockReturnValue(contactBuilder);
    vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

    const request = createRequestWithBody(
      { interaction_type: 'meeting' },
      'http://localhost:3000/api/contacts/123e4567-e89b-12d3-a456-426614174000/interaction'
    );
    const params = Promise.resolve({ id: '123e4567-e89b-12d3-a456-426614174000' });
    await createInteraction(request, { params });

    expect(contactBuilder.eq).toHaveBeenCalledWith('user_id', mockUser.id);
  });

  it('should validate notes length (max 2000 characters)', async () => {
    const mockClient = createMockSupabaseClient();
    vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

    const longNotes = 'a'.repeat(2001);
    const request = createRequestWithBody(
      { interaction_type: 'meeting', notes: longNotes },
      'http://localhost:3000/api/contacts/123e4567-e89b-12d3-a456-426614174000/interaction'
    );
    const params = Promise.resolve({ id: '123e4567-e89b-12d3-a456-426614174000' });
    const response = await createInteraction(request, { params });
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.error.code).toBe('VALIDATION_ERROR');
  });

  it('should default follow_up_needed to false', async () => {
    const mockClient = createMockSupabaseClient();

    const contactBuilder = createMockQueryBuilder(sampleContact);
    const interactionBuilder = createMockQueryBuilder({ ...sampleInteraction, follow_up_needed: false });
    const updatedContactData = {
      ...sampleContact,
      last_interaction_at: expect.any(String),
      relationship_strength: 0.6,
    };
    const updateBuilder = {
      update: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: updatedContactData, error: null }),
    };

    let callCount = 0;
    mockClient.from.mockImplementation((table: string) => {
      if (table === 'contacts') {
        if (callCount === 0) {
          callCount++;
          return contactBuilder;
        }
        return updateBuilder;
      }
      return interactionBuilder;
    });

    vi.mocked(createServerClient).mockResolvedValue(mockClient as any);

    const request = createRequestWithBody(
      { interaction_type: 'email' },
      'http://localhost:3000/api/contacts/123e4567-e89b-12d3-a456-426614174000/interaction'
    );
    const params = Promise.resolve({ id: '123e4567-e89b-12d3-a456-426614174000' });
    const response = await createInteraction(request, { params });
    const json = await response.json();

    expect(response.status).toBe(201);
    expect(json.data.follow_up_needed).toBe(false);
  });
});
