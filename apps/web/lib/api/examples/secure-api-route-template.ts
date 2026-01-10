/**
 * Secure API Route Template
 *
 * This file demonstrates how to implement a fully secure API route
 * using all available security utilities from the Fern security infrastructure.
 *
 * Copy this template when creating new API endpoints.
 */

import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import {
  // Authentication
  requireAuth,

  // Input validation
  parseBody,
  parseQuery,

  // Response helpers
  successResponse,
  paginatedResponse,

  // Error handling
  handleSupabaseError,
  badRequest,
  forbidden,
  notFound,

  // Security validation
  validateApiSecurity,
  validateBodySize,
  validateContentType,
  validateMethod,
  validateOrigin,
  BODY_SIZE_LIMITS,

  // SQL sanitization
  escapeSqlLikePattern,

  // Rate limiting (optional - already applied in middleware)
  checkRateLimit,
  authRateLimiter,

  // Secure logging
  secureLogger,
} from '@/lib/api';
import { z } from 'zod';

// ============================================================================
// EXAMPLE 1: Simple GET Endpoint with Query Parameters
// ============================================================================

const QuerySchema = z.object({
  search: z.string().optional(),
  limit: z.number().min(1).max(100).default(50),
  offset: z.number().min(0).default(0),
});

export async function GET(request: NextRequest) {
  // Step 1: Authentication check
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  // Step 2: Parse and validate query parameters
  const query = parseQuery(request, QuerySchema);
  if ('error' in query) return query.error;

  // Step 3: Create Supabase client
  const supabase = await createServerClient();

  // Step 4: SQL injection protection for search
  let dbQuery = supabase
    .from('items')
    .select('*', { count: 'exact' })
    .eq('user_id', auth.user.id);

  if (query.data.search) {
    const escapedSearch = escapeSqlLikePattern(query.data.search);
    dbQuery = dbQuery.ilike('name', `%${escapedSearch}%`);
  }

  // Step 5: Execute query
  const offset = query.data.offset ?? 0;
  const limit = query.data.limit ?? 50;
  const { data, error, count } = await dbQuery
    .range(offset, offset + limit - 1);

  if (error) {
    secureLogger.databaseError('Error fetching items', error);
    return handleSupabaseError(error);
  }

  // Step 6: Return paginated response
  return paginatedResponse(data, {
    limit,
    offset,
    total: count ?? 0,
  });
}

// ============================================================================
// EXAMPLE 2: POST Endpoint with Comprehensive Security
// ============================================================================

const CreateItemSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  tags: z.array(z.string()).max(10).optional(),
});

export async function POST(request: NextRequest) {
  // Step 1: Comprehensive security validation (all-in-one)
  const securityCheck = await validateApiSecurity(request, {
    maxBodySize: BODY_SIZE_LIMITS.JSON,
    allowedContentTypes: ['application/json'],
    allowedMethods: ['POST'],
    validateOrigin: true, // CSRF protection
  });

  if (securityCheck) {
    return securityCheck;
  }

  // Step 2: Authentication
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  // Step 3: Parse and validate body
  const body = await parseBody(request, CreateItemSchema);
  if ('error' in body) return body.error;

  // Step 4: Business logic validation (if needed)
  if (body.data.name.toLowerCase() === 'restricted') {
    secureLogger.warn('Attempted to create restricted item', {
      userId: auth.user.id,
    });
    return badRequest('Item name is restricted');
  }

  // Step 5: Database operation
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from('items')
    .insert({
      user_id: auth.user.id,
      ...body.data,
    })
    .select()
    .single();

  if (error) {
    secureLogger.databaseError('Error creating item', error);
    return handleSupabaseError(error);
  }

  // Step 6: Success response with 201 Created
  secureLogger.info('Item created successfully', {
    itemId: data.id,
    userId: auth.user.id,
  });

  return successResponse(data, 201);
}

// ============================================================================
// EXAMPLE 3: PUT/PATCH Endpoint with Resource Ownership Check
// ============================================================================

const UpdateItemSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  description: z.string().optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  // Step 1: Validate HTTP method
  const methodCheck = validateMethod(request, ['PATCH']);
  if (methodCheck) return methodCheck;

  // Step 2: Validate body size
  const sizeCheck = await validateBodySize(request, BODY_SIZE_LIMITS.JSON);
  if (sizeCheck) return sizeCheck;

  // Step 3: Validate Content-Type
  const contentTypeCheck = validateContentType(request, ['application/json']);
  if (contentTypeCheck) return contentTypeCheck;

  // Step 4: CSRF protection
  const originCheck = validateOrigin(request);
  if (originCheck) return originCheck;

  // Step 5: Authentication
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  // Step 6: Parse body
  const body = await parseBody(request, UpdateItemSchema);
  if ('error' in body) return body.error;

  // Step 7: Check resource ownership
  const supabase = await createServerClient();
  const { data: existingItem, error: fetchError } = await supabase
    .from('items')
    .select('id, user_id')
    .eq('id', params.id)
    .single();

  if (fetchError || !existingItem) {
    return notFound('Item not found');
  }

  if (existingItem.user_id !== auth.user.id) {
    secureLogger.warn('Unauthorized resource access attempt', {
      userId: auth.user.id,
      itemId: params.id,
      ownerId: existingItem.user_id,
    });
    return forbidden('You do not have permission to update this item');
  }

  // Step 8: Update resource
  const { data, error } = await supabase
    .from('items')
    .update(body.data)
    .eq('id', params.id)
    .select()
    .single();

  if (error) {
    secureLogger.databaseError('Error updating item', error);
    return handleSupabaseError(error);
  }

  return successResponse(data);
}

// ============================================================================
// EXAMPLE 4: DELETE Endpoint
// ============================================================================

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  // Step 1: Security checks
  const methodCheck = validateMethod(request, ['DELETE']);
  if (methodCheck) return methodCheck;

  const originCheck = validateOrigin(request);
  if (originCheck) return originCheck;

  // Step 2: Authentication
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  // Step 3: Check ownership and delete
  const supabase = await createServerClient();
  const { error } = await supabase
    .from('items')
    .delete()
    .eq('id', params.id)
    .eq('user_id', auth.user.id); // Ensures user owns the resource

  if (error) {
    secureLogger.databaseError('Error deleting item', error);
    return handleSupabaseError(error);
  }

  // Step 4: No content response (204)
  return new NextResponse(null, { status: 204 });
}

// ============================================================================
// EXAMPLE 5: Strict Rate Limiting for Sensitive Endpoints
// ============================================================================

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export async function POST_AUTH(request: NextRequest) {
  // Step 1: Extra strict rate limiting for auth endpoints
  // Note: This is in addition to middleware rate limiting
  const rateLimitCheck = await checkRateLimit(request, authRateLimiter);
  if (rateLimitCheck) {
    secureLogger.warn('Rate limit exceeded on auth endpoint', {
      ip: request.headers.get('x-forwarded-for') || 'unknown',
    });
    return rateLimitCheck;
  }

  // Step 2: Validate body size (smaller limit for auth)
  const sizeCheck = await validateBodySize(request, BODY_SIZE_LIMITS.AUTH);
  if (sizeCheck) return sizeCheck;

  // Step 3: Parse credentials
  const body = await parseBody(request, LoginSchema);
  if ('error' in body) return body.error;

  // Step 4: Authentication logic
  // ... handle login ...

  return successResponse({ message: 'Logged in successfully' });
}

// ============================================================================
// EXAMPLE 6: File Upload Endpoint
// ============================================================================

export async function POST_UPLOAD(request: NextRequest) {
  // Step 1: Authentication
  const auth = await requireAuth();
  if ('error' in auth) return auth.error;

  // Step 2: Larger body size limit for uploads
  const sizeCheck = await validateBodySize(request, BODY_SIZE_LIMITS.UPLOAD);
  if (sizeCheck) return sizeCheck;

  // Step 3: Validate Content-Type for multipart
  const contentTypeCheck = validateContentType(request, [
    'multipart/form-data',
    'application/octet-stream',
  ]);
  if (contentTypeCheck) return contentTypeCheck;

  // Step 4: Handle file upload
  const formData = await request.formData();
  const file = formData.get('file') as File;

  if (!file) {
    return badRequest('No file provided');
  }

  // Validate file type
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    return badRequest('Invalid file type. Only images are allowed.');
  }

  // Validate file size (additional check)
  if (file.size > BODY_SIZE_LIMITS.UPLOAD) {
    return badRequest('File too large. Maximum size is 10MB.');
  }

  // Process file upload...
  secureLogger.info('File uploaded successfully', {
    userId: auth.user.id,
    fileName: file.name,
    fileSize: file.size,
    fileType: file.type,
  });

  return successResponse({ message: 'File uploaded successfully' });
}

// ============================================================================
// EXAMPLE 7: Public Endpoint (No Auth Required)
// ============================================================================

export async function GET_PUBLIC(request: NextRequest) {
  // Even public endpoints should have basic protections

  // Step 1: Rate limiting (uses default apiRateLimiter from middleware)
  // No need to explicitly check - middleware handles it

  // Step 2: Input validation
  const url = new URL(request.url);
  const query = url.searchParams.get('query');

  if (query) {
    // SQL injection protection even for public endpoints
    const escapedQuery = escapeSqlLikePattern(query);

    // Query public data...
    const supabase = await createServerClient();
    const { data, error } = await supabase
      .from('public_items')
      .select('*')
      .ilike('name', `%${escapedQuery}%`)
      .limit(20);

    if (error) {
      secureLogger.databaseError('Error fetching public items', error);
      return handleSupabaseError(error);
    }

    return successResponse(data);
  }

  return successResponse([]);
}

// ============================================================================
// Security Best Practices Summary
// ============================================================================

/**
 * CHECKLIST FOR EVERY API ROUTE:
 *
 * 1. ✅ Rate Limiting (automatic via middleware)
 * 2. ✅ Authentication (requireAuth for protected routes)
 * 3. ✅ Input Validation (parseBody/parseQuery with Zod schemas)
 * 4. ✅ Body Size Validation (validateBodySize)
 * 5. ✅ Content-Type Validation (validateContentType)
 * 6. ✅ HTTP Method Validation (validateMethod)
 * 7. ✅ CSRF Protection (validateOrigin for state-changing ops)
 * 8. ✅ SQL Injection Prevention (escapeSqlLikePattern)
 * 9. ✅ Resource Ownership Check (user_id validation)
 * 10. ✅ Secure Error Handling (handleSupabaseError, no leaks)
 * 11. ✅ Secure Logging (secureLogger with PII redaction)
 * 12. ✅ Proper HTTP Status Codes (201, 204, 400, 401, 403, 404, 413, 429)
 *
 * OPTIONAL ENHANCEMENTS:
 * - Custom rate limiting for specific endpoints
 * - File type validation for uploads
 * - URL validation with SSRF prevention (validateUrl)
 * - Security headers (applySecurityHeaders)
 * - CSP headers (buildCSP)
 */

/**
 * QUICK REFERENCE: Common Patterns
 *
 * // Minimal secure GET
 * const auth = await requireAuth();
 * if ('error' in auth) return auth.error;
 * const query = parseQuery(request, Schema);
 * if ('error' in query) return query.error;
 * // ... fetch data ...
 * return successResponse(data);
 *
 * // Minimal secure POST
 * const auth = await requireAuth();
 * if ('error' in auth) return auth.error;
 * const body = await parseBody(request, Schema);
 * if ('error' in body) return body.error;
 * // ... create resource ...
 * return successResponse(data, 201);
 *
 * // Comprehensive security
 * const securityCheck = await validateApiSecurity(request, options);
 * if (securityCheck) return securityCheck;
 * const auth = await requireAuth();
 * if ('error' in auth) return auth.error;
 * // ... continue ...
 */
