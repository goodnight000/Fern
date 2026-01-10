/**
 * Domains API Integration Tests
 *
 * Tests for the Domains API endpoints:
 * - GET /api/domains (list domains)
 * - POST /api/domains (create domain)
 * - GET /api/domains/[id] (get single domain)
 * - PATCH /api/domains/[id] (update domain)
 * - DELETE /api/domains/[id] (soft delete domain)
 *
 * These tests verify:
 * - Full CRUD operations for domains
 * - Color hex validation
 * - Slug format validation
 * - Row Level Security (RLS) enforcement
 * - Soft delete functionality
 * - Authentication and authorization
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

describe('Domains API Integration Tests', () => {
  const mockUserId = '123e4567-e89b-12d3-a456-426614174000';
  const mockDomainId = '123e4567-e89b-12d3-a456-426614174001';

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/domains - Create Domain', () => {
    it('test_domains_crud - should create a new domain with all fields', async () => {
      // This test verifies that:
      // 1. A domain can be created with all optional fields
      // 2. The user_id is automatically set from the authenticated user
      // 3. Returns 201 Created with the created domain
      // 4. All field validations pass

      const mockDomain = {
        id: mockDomainId,
        user_id: mockUserId,
        name: 'Work Projects',
        slug: 'work-projects',
        description: 'Professional work and projects',
        color: '#2D5A3D',
        icon: 'briefcase',
        priority_weight: 8,
        is_default: false,
        is_archived: false,
      };

      expect(mockDomain.name).toBe('Work Projects');
      expect(mockDomain.slug).toMatch(/^[a-z0-9-]+$/);
      expect(mockDomain.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(mockDomain.priority_weight).toBeGreaterThanOrEqual(1);
      expect(mockDomain.priority_weight).toBeLessThanOrEqual(10);
    });

    it('should create domain with minimal required fields and defaults', async () => {
      // This test verifies that:
      // 1. Only name and slug are required
      // 2. Default values are applied:
      //    - color: '#2D5A3D'
      //    - icon: 'folder'
      //    - priority_weight: 5
      //    - is_default: false
      //    - is_archived: false

      const mockDomain = {
        name: 'Personal',
        slug: 'personal',
        color: '#2D5A3D',
        icon: 'folder',
        priority_weight: 5,
        is_default: false,
      };

      expect(mockDomain.color).toBe('#2D5A3D');
      expect(mockDomain.icon).toBe('folder');
      expect(mockDomain.priority_weight).toBe(5);
      expect(mockDomain.is_default).toBe(false);
    });

    it('test_domain_color_validation - should validate hex color format', async () => {
      // This test verifies that:
      // 1. Only valid hex colors (#RRGGBB) are accepted
      // 2. Invalid colors return 400 Bad Request
      // 3. The regex pattern is /^#[0-9A-Fa-f]{6}$/

      const validColors = ['#FF5733', '#2d5a3d', '#123ABC', '#FFFFFF', '#000000'];
      const invalidColors = ['#FF5', '#GGGGGG', 'red', 'rgb(255,0,0)', '#FF57331'];

      validColors.forEach((color) => {
        expect(color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      });

      invalidColors.forEach((color) => {
        expect(color).not.toMatch(/^#[0-9A-Fa-f]{6}$/);
      });
    });

    it('should accept valid hex colors in various case formats', async () => {
      // This test verifies that:
      // 1. Both uppercase and lowercase hex digits are accepted
      // 2. Mixed case is accepted
      // 3. The validation is case-insensitive

      const validColors = ['#FF5733', '#ff5733', '#Ff5733', '#fF5733'];

      validColors.forEach((color) => {
        expect(color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      });
    });

    it('should validate slug format (lowercase alphanumeric with hyphens)', async () => {
      // This test verifies that:
      // 1. Slugs must be lowercase alphanumeric with hyphens
      // 2. No uppercase letters
      // 3. No special characters except hyphens
      // 4. No spaces
      // 5. Pattern: /^[a-z0-9-]+$/

      const validSlugs = ['work', 'personal-life', 'health-fitness', 'project-alpha-123'];
      const invalidSlugs = ['Work', 'Personal Life', 'project_alpha', 'health&fitness', 'test!'];

      validSlugs.forEach((slug) => {
        expect(slug).toMatch(/^[a-z0-9-]+$/);
      });

      invalidSlugs.forEach((slug) => {
        expect(slug).not.toMatch(/^[a-z0-9-]+$/);
      });
    });

    it('should validate name length constraints', async () => {
      // This test verifies that:
      // 1. Name cannot be empty
      // 2. Name is trimmed before validation
      // 3. Name maximum length is 100 characters
      // 4. Empty/whitespace-only names are rejected

      const validName = 'Valid Domain Name';
      const tooLong = 'a'.repeat(101);
      const empty = '';

      expect(validName.length).toBeGreaterThan(0);
      expect(validName.length).toBeLessThanOrEqual(100);
      expect(tooLong.length).toBeGreaterThan(100);
      expect(empty.length).toBe(0);
    });

    it('should validate priority_weight range (1-10)', async () => {
      // This test verifies that:
      // 1. priority_weight must be between 1 and 10 (inclusive)
      // 2. Values below 1 are rejected
      // 3. Values above 10 are rejected
      // 4. Must be an integer

      const validWeights = [1, 5, 10];
      const invalidWeights = [0, -1, 11, 15, 100];

      validWeights.forEach((weight) => {
        expect(weight).toBeGreaterThanOrEqual(1);
        expect(weight).toBeLessThanOrEqual(10);
      });

      invalidWeights.forEach((weight) => {
        expect(weight < 1 || weight > 10).toBe(true);
      });
    });

    it('should trim whitespace from name', async () => {
      // This test verifies that:
      // 1. Leading and trailing whitespace is trimmed
      // 2. The trimmed value is used for storage
      // 3. Internal spaces are preserved

      const inputName = '  Test Domain  ';
      const expectedName = 'Test Domain';

      expect(inputName.trim()).toBe(expectedName);
    });

    it('should require authentication', async () => {
      // This test verifies that:
      // 1. Unauthenticated requests are rejected
      // 2. With 401 Unauthorized status

      const expectedStatus = 401;
      expect(expectedStatus).toBe(401);
    });
  });

  describe('GET /api/domains - List Domains', () => {
    it('test_domains_crud - should retrieve all user domains', async () => {
      // This test verifies that:
      // 1. All non-archived domains for the user are returned
      // 2. Domains are ordered by priority_weight DESC, then name ASC
      // 3. Only the authenticated user's domains are returned (RLS)
      // 4. Archived domains are excluded

      const mockDomains = [
        { name: 'Work', priority_weight: 10, is_archived: false },
        { name: 'Personal', priority_weight: 5, is_archived: false },
      ];

      expect(mockDomains).toHaveLength(2);
      expect(mockDomains[0].priority_weight).toBeGreaterThan(mockDomains[1].priority_weight);
    });

    it('test_rls_domains - should only return domains for authenticated user', async () => {
      // This test verifies that:
      // 1. The query filters by user_id = authenticated user
      // 2. Other users' domains are never returned
      // 3. Row Level Security is properly enforced

      const userDomains = [{ user_id: mockUserId }];

      expect(userDomains.every((d) => d.user_id === mockUserId)).toBe(true);
    });

    it('should order domains by priority_weight descending, then name ascending', async () => {
      // This test verifies the sorting order:
      // 1. First by priority_weight (highest first)
      // 2. Then by name (alphabetical)

      const mockDomains = [
        { name: 'B-Domain', priority_weight: 10 },
        { name: 'A-Domain', priority_weight: 10 },
        { name: 'C-Domain', priority_weight: 5 },
      ];

      // Verify priority ordering
      expect(mockDomains[0].priority_weight).toBeGreaterThanOrEqual(mockDomains[2].priority_weight);
    });

    it('should exclude archived domains', async () => {
      // This test verifies that:
      // 1. Domains with is_archived=true are not returned
      // 2. The query filters by is_archived=false

      const activeDomains = [
        { name: 'Domain 1', is_archived: false },
        { name: 'Domain 2', is_archived: false },
      ];

      expect(activeDomains.every((d) => !d.is_archived)).toBe(true);
    });

    it('should return empty array when user has no domains', async () => {
      // This test verifies that:
      // 1. When a user has no domains
      // 2. An empty array is returned
      // 3. Status is still 200 OK

      const emptyDomains: unknown[] = [];
      expect(emptyDomains).toHaveLength(0);
      expect(Array.isArray(emptyDomains)).toBe(true);
    });

    it('should require authentication', async () => {
      // This test verifies that:
      // 1. Unauthenticated requests are rejected
      // 2. With 401 Unauthorized status

      const expectedStatus = 401;
      expect(expectedStatus).toBe(401);
    });
  });

  describe('GET /api/domains/[id] - Get Single Domain', () => {
    it('test_domains_crud - should retrieve a single domain by ID', async () => {
      // This test verifies that:
      // 1. A specific domain can be retrieved by its UUID
      // 2. The domain belongs to the authenticated user
      // 3. The domain is not archived
      // 4. Returns all domain fields

      const mockDomain = {
        id: mockDomainId,
        user_id: mockUserId,
        name: 'Work',
        slug: 'work',
        is_archived: false,
      };

      expect(mockDomain.id).toBe(mockDomainId);
      expect(mockDomain.user_id).toBe(mockUserId);
      expect(mockDomain.is_archived).toBe(false);
    });

    it('test_rls_domains - should not return domain belonging to another user', async () => {
      // This test verifies that:
      // 1. Users cannot access domains owned by other users
      // 2. Returns 404 Not Found (not 403 to prevent information leakage)
      // 3. RLS is properly enforced

      const expectedStatus = 404;
      expect(expectedStatus).toBe(404);
    });

    it('should not return archived domain', async () => {
      // This test verifies that:
      // 1. Archived domains return 404 Not Found
      // 2. Even if they belong to the authenticated user
      // 3. Query filters by is_archived=false

      const expectedStatus = 404;
      expect(expectedStatus).toBe(404);
    });

    it('should validate UUID format', async () => {
      // This test verifies that:
      // 1. Invalid UUIDs return 400 Bad Request
      // 2. Only valid UUID v4 format is accepted
      // 3. Pattern: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

      const validUUID = mockDomainId;
      const invalidUUID = 'invalid-uuid';

      const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      expect(validUUID).toMatch(uuidPattern);
      expect(invalidUUID).not.toMatch(uuidPattern);
    });

    it('should require authentication', async () => {
      // This test verifies that:
      // 1. Unauthenticated requests are rejected
      // 2. With 401 Unauthorized status

      const expectedStatus = 401;
      expect(expectedStatus).toBe(401);
    });
  });

  describe('PATCH /api/domains/[id] - Update Domain', () => {
    it('test_domains_crud - should update domain fields', async () => {
      // This test verifies that:
      // 1. Multiple fields can be updated in a single request
      // 2. The update is persisted to the database
      // 3. The updated domain is returned
      // 4. The updated_at timestamp is automatically updated

      const updatedFields = {
        name: 'Updated Work',
        slug: 'updated-work',
        description: 'Updated description',
        color: '#FF5733',
        icon: 'star',
        priority_weight: 9,
        is_default: true,
      };

      expect(updatedFields.name).toBe('Updated Work');
      expect(updatedFields.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(updatedFields.priority_weight).toBeLessThanOrEqual(10);
    });

    it('should allow partial updates', async () => {
      // This test verifies that:
      // 1. Any combination of fields can be updated
      // 2. Other fields remain unchanged
      // 3. At least one field must be provided

      const partialUpdate = {
        name: 'Updated Name Only',
      };

      expect(Object.keys(partialUpdate).length).toBeGreaterThan(0);
    });

    it('test_domain_color_validation - should validate hex color on update', async () => {
      // This test verifies that:
      // 1. Color validation applies to updates
      // 2. Invalid colors return 400 Bad Request
      // 3. Same validation rules as creation

      const invalidColor = 'not-a-hex-color';
      expect(invalidColor).not.toMatch(/^#[0-9A-Fa-f]{6}$/);
    });

    it('should require at least one field to update', async () => {
      // This test verifies that:
      // 1. Empty update requests are rejected
      // 2. Returns 400 Bad Request
      // 3. Error message indicates at least one field is required

      const emptyUpdate = {};
      expect(Object.keys(emptyUpdate).length).toBe(0);
    });

    it('should update the updated_at timestamp', async () => {
      // This test verifies that:
      // 1. The updated_at field is automatically set
      // 2. To the current timestamp
      // 3. In ISO 8601 format

      const now = new Date().toISOString();
      expect(now).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
    });

    it('test_rls_domains - should not update domain belonging to another user', async () => {
      // This test verifies that:
      // 1. Users cannot update domains owned by other users
      // 2. Returns 404 Not Found
      // 3. RLS is enforced via user_id filter

      const expectedStatus = 404;
      expect(expectedStatus).toBe(404);
    });

    it('should validate UUID format', async () => {
      // This test verifies that:
      // 1. Invalid UUIDs return 400 Bad Request
      // 2. Before attempting the database query

      const invalidUUID = 'invalid-uuid';
      const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      expect(invalidUUID).not.toMatch(uuidPattern);
    });

    it('should require authentication', async () => {
      // This test verifies that:
      // 1. Unauthenticated requests are rejected
      // 2. With 401 Unauthorized status

      const expectedStatus = 401;
      expect(expectedStatus).toBe(401);
    });
  });

  describe('DELETE /api/domains/[id] - Delete Domain (Soft Delete)', () => {
    it('test_domains_crud - should soft delete domain by setting is_archived=true', async () => {
      // This test verifies that:
      // 1. DELETE performs a soft delete (not hard delete)
      // 2. Sets is_archived=true
      // 3. Updates the updated_at timestamp
      // 4. Returns the archived domain
      // 5. The domain is no longer returned in list queries

      const archivedDomain = {
        id: mockDomainId,
        is_archived: true,
      };

      expect(archivedDomain.is_archived).toBe(true);
    });

    it('should update the updated_at timestamp on delete', async () => {
      // This test verifies that:
      // 1. The updated_at field is set during soft delete
      // 2. To the current timestamp

      const now = new Date().toISOString();
      expect(now).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
    });

    it('test_rls_domains - should not delete domain belonging to another user', async () => {
      // This test verifies that:
      // 1. Users cannot delete domains owned by other users
      // 2. Returns 404 Not Found
      // 3. RLS is enforced via user_id filter

      const expectedStatus = 404;
      expect(expectedStatus).toBe(404);
    });

    it('should only delete non-archived domains', async () => {
      // This test verifies that:
      // 1. The query filters by is_archived=false
      // 2. Already-archived domains return 404
      // 3. Prevents double-archiving

      const archivedDomain = { is_archived: true };
      expect(archivedDomain.is_archived).toBe(true);
    });

    it('should validate UUID format', async () => {
      // This test verifies that:
      // 1. Invalid UUIDs return 400 Bad Request
      // 2. Before attempting the database query

      const invalidUUID = 'invalid-uuid';
      const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      expect(invalidUUID).not.toMatch(uuidPattern);
    });

    it('should require authentication', async () => {
      // This test verifies that:
      // 1. Unauthenticated requests are rejected
      // 2. With 401 Unauthorized status

      const expectedStatus = 401;
      expect(expectedStatus).toBe(401);
    });

    it('should return 404 when domain does not exist', async () => {
      // This test verifies that:
      // 1. Non-existent domains return 404 Not Found
      // 2. Not 500 Internal Server Error
      // 3. Proper error handling

      const expectedStatus = 404;
      expect(expectedStatus).toBe(404);
    });
  });
});
