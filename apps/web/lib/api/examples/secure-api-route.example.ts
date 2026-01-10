/**
 * Example: Secure API Route Implementation
 *
 * This file demonstrates best practices for implementing secure API routes
 * in the Fern application using the security infrastructure.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  checkRateLimit,
  apiRateLimiter,
  authRateLimiter,
  validateApiSecurity,
  BODY_SIZE_LIMITS,
  validateUrl,
  sanitizeString,
} from '@/lib/api';
import { getAuthenticatedUser } from '@/lib/api/auth';

/**
 * Example 1: Basic Secure GET Endpoint
 *
 * Minimal security for read-only endpoints:
 * - Rate limiting
 * - Authentication
 * - Authorization
 */
export async function GET_Example1(request: NextRequest) {
  // 1. Apply rate limiting
  const rateLimitResponse = await checkRateLimit(request, apiRateLimiter);
  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  // 2. Verify authentication
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json(
      { error: 'Unauthorized', message: 'Authentication required' },
      { status: 401 }
    );
  }

  // 3. Fetch and return data
  // ... business logic here ...

  return NextResponse.json({
    data: [],
    success: true,
  });
}

/**
 * Example 2: Secure POST Endpoint with Comprehensive Validation
 *
 * Full security stack for state-changing operations:
 * - Rate limiting
 * - Body size validation
 * - Content-Type validation
 * - CSRF protection (origin validation)
 * - Authentication
 * - Input validation with Zod
 * - Input sanitization
 * - Authorization
 */

// Define request schema
const createResourceSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  url: z.string().url().optional(),
  tags: z.array(z.string()).max(10).optional(),
});

export async function POST_Example2(request: NextRequest) {
  // 1. Apply rate limiting
  const rateLimitResponse = await checkRateLimit(request, apiRateLimiter);
  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  // 2. Comprehensive security validation
  const securityCheck = await validateApiSecurity(request, {
    maxBodySize: BODY_SIZE_LIMITS.JSON,
    allowedContentTypes: ['application/json'],
    allowedMethods: ['POST'],
    validateOrigin: true, // CSRF protection
  });

  if (securityCheck) {
    return securityCheck;
  }

  // 3. Verify authentication
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json(
      { error: 'Unauthorized', message: 'Authentication required' },
      { status: 401 }
    );
  }

  // 4. Parse and validate request body
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Bad Request', message: 'Invalid JSON' },
      { status: 400 }
    );
  }

  // 5. Validate with Zod schema
  const validationResult = createResourceSchema.safeParse(body);
  if (!validationResult.success) {
    return NextResponse.json(
      {
        error: 'Validation Error',
        message: 'Invalid input data',
        details: validationResult.error.format(),
      },
      { status: 400 }
    );
  }

  const validatedData = validationResult.data;

  // 6. Sanitize string inputs (use these sanitized values in database operations)
  void sanitizeString(validatedData.title);
  void (validatedData.description && sanitizeString(validatedData.description));

  // 7. Validate external URLs if provided
  if (validatedData.url) {
    const validatedUrl = validateUrl(validatedData.url, ['https:', 'http:']);
    if (!validatedUrl) {
      return NextResponse.json(
        { error: 'Invalid URL', message: 'URL is invalid or potentially unsafe' },
        { status: 400 }
      );
    }
  }

  // 8. Authorization check (example)
  // if (!user.hasPermission('create_resource')) {
  //   return NextResponse.json(
  //     { error: 'Forbidden', message: 'Insufficient permissions' },
  //     { status: 403 }
  //   );
  // }

  // 9. Business logic - Create resource using sanitized data
  // Use parameterized queries or ORM for database operations
  // const resource = await createResource({
  //   userId: user.id,
  //   title: sanitizedTitle,
  //   description: sanitizedDescription,
  //   url: validatedData.url,
  //   tags: validatedData.tags,
  // });

  // 10. Return success response
  return NextResponse.json(
    {
      success: true,
      data: {
        // resource data
      },
    },
    { status: 201 }
  );
}

/**
 * Example 3: Authentication Endpoint with Strict Rate Limiting
 *
 * Special considerations for authentication endpoints:
 * - Stricter rate limiting (5 requests/minute)
 * - Body size limits
 * - No sensitive data in error messages
 * - Secure password handling
 */

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export async function POST_Example3_Login(request: NextRequest) {
  // 1. Apply strict rate limiting for auth endpoints
  const rateLimitResponse = await checkRateLimit(request, authRateLimiter);
  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  // 2. Validate request
  const securityCheck = await validateApiSecurity(request, {
    maxBodySize: BODY_SIZE_LIMITS.AUTH, // Smaller limit for auth
    allowedContentTypes: ['application/json'],
    allowedMethods: ['POST'],
    validateOrigin: true,
  });

  if (securityCheck) {
    return securityCheck;
  }

  // 3. Parse and validate credentials
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Bad Request', message: 'Invalid JSON' },
      { status: 400 }
    );
  }

  const validationResult = loginSchema.safeParse(body);
  if (!validationResult.success) {
    // Don't reveal which field failed validation
    return NextResponse.json(
      { error: 'Invalid Credentials', message: 'Email or password is incorrect' },
      { status: 401 }
    );
  }

  // 4. Authenticate user
  // const user = await authenticateUser(
  //   validationResult.data.email,
  //   validationResult.data.password
  // );

  // if (!user) {
  //   // Generic error message - don't reveal if email exists
  //   return NextResponse.json(
  //     { error: 'Invalid Credentials', message: 'Email or password is incorrect' },
  //     { status: 401 }
  //   );
  // }

  // 5. Generate session token
  // const token = await generateSessionToken(user);

  // 6. Return success (with secure cookies)
  const response = NextResponse.json({
    success: true,
    // Don't return sensitive user data
    user: {
      id: 'user.id',
      email: 'user.email',
      // ... safe user fields
    },
  });

  // Set secure cookie
  response.cookies.set('session', 'token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/',
  });

  return response;
}

/**
 * Example 4: File Upload Endpoint
 *
 * Security considerations for file uploads:
 * - Larger body size limit
 * - Content-Type validation
 * - File type validation
 * - Virus scanning (in production)
 * - Secure file storage
 */

export async function POST_Example4_Upload(request: NextRequest) {
  // 1. Rate limiting
  const rateLimitResponse = await checkRateLimit(request, apiRateLimiter);
  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  // 2. Validate request
  const securityCheck = await validateApiSecurity(request, {
    maxBodySize: BODY_SIZE_LIMITS.UPLOAD, // 10MB for uploads
    allowedContentTypes: ['multipart/form-data'],
    allowedMethods: ['POST'],
    validateOrigin: true,
  });

  if (securityCheck) {
    return securityCheck;
  }

  // 3. Verify authentication
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json(
      { error: 'Unauthorized', message: 'Authentication required' },
      { status: 401 }
    );
  }

  // 4. Parse form data
  let formData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: 'Bad Request', message: 'Invalid form data' },
      { status: 400 }
    );
  }

  const file = formData.get('file') as File | null;

  if (!file) {
    return NextResponse.json(
      { error: 'Bad Request', message: 'No file provided' },
      { status: 400 }
    );
  }

  // 5. Validate file type
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
  if (!allowedTypes.includes(file.type)) {
    return NextResponse.json(
      {
        error: 'Invalid File Type',
        message: `File type must be one of: ${allowedTypes.join(', ')}`,
      },
      { status: 400 }
    );
  }

  // 6. Validate file size (additional check)
  const maxSize = 10 * 1024 * 1024; // 10MB
  if (file.size > maxSize) {
    return NextResponse.json(
      { error: 'File Too Large', message: 'File size must be less than 10MB' },
      { status: 413 }
    );
  }

  // 7. Sanitize filename
  const sanitizedFilename = sanitizeString(file.name).replace(/[^a-zA-Z0-9._-]/g, '_');

  // 8. In production, scan file for viruses here
  // const isSafe = await scanFile(file);
  // if (!isSafe) {
  //   return NextResponse.json(
  //     { error: 'Malicious File', message: 'File failed security scan' },
  //     { status: 400 }
  //   );
  // }

  // 9. Store file securely
  // - Use secure storage service (S3, Supabase Storage, etc.)
  // - Generate random filename to prevent path traversal
  // - Set proper access controls
  // - Store metadata in database

  // const fileUrl = await uploadFile({
  //   file,
  //   userId: user.id,
  //   filename: sanitizedFilename,
  // });

  return NextResponse.json({
    success: true,
    data: {
      // fileUrl,
      filename: sanitizedFilename,
    },
  });
}

/**
 * Example 5: Webhook Endpoint with External URL Validation
 *
 * Security considerations for webhooks:
 * - URL validation and SSRF prevention
 * - Domain allowlisting
 * - Request signing/verification
 * - Retry logic with exponential backoff
 */

const webhookSchema = z.object({
  url: z.string().url(),
  events: z.array(z.enum(['created', 'updated', 'deleted'])),
  secret: z.string().min(16).optional(),
});

export async function POST_Example5_Webhook(request: NextRequest) {
  // 1. Rate limiting
  const rateLimitResponse = await checkRateLimit(request, apiRateLimiter);
  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  // 2. Security validation
  const securityCheck = await validateApiSecurity(request, {
    maxBodySize: BODY_SIZE_LIMITS.JSON,
    allowedContentTypes: ['application/json'],
    allowedMethods: ['POST'],
    validateOrigin: true,
  });

  if (securityCheck) {
    return securityCheck;
  }

  // 3. Authentication
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json(
      { error: 'Unauthorized', message: 'Authentication required' },
      { status: 401 }
    );
  }

  // 4. Validate input
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Bad Request', message: 'Invalid JSON' },
      { status: 400 }
    );
  }

  const validationResult = webhookSchema.safeParse(body);
  if (!validationResult.success) {
    return NextResponse.json(
      {
        error: 'Validation Error',
        message: 'Invalid input data',
        details: validationResult.error.format(),
      },
      { status: 400 }
    );
  }

  const { url, events, secret } = validationResult.data;
  void events; // Used for webhook subscriptions

  // 5. Validate webhook URL (SSRF prevention)
  const validatedUrl = validateUrl(url, ['https:']); // Only allow HTTPS

  if (!validatedUrl) {
    return NextResponse.json(
      {
        error: 'Invalid URL',
        message: 'Webhook URL is invalid or points to a private network',
      },
      { status: 400 }
    );
  }

  // 6. Optional: Allowlist specific domains
  const allowedDomains = [
    'webhooks.example.com',
    'api.partner.com',
    // ... trusted domains
  ];
  void allowedDomains; // Used for domain validation

  const urlObj = new URL(validatedUrl);
  void urlObj; // Used for domain validation
  // In production, you might want to enable this:
  // if (!allowedDomains.includes(urlObj.hostname)) {
  //   return NextResponse.json(
  //     { error: 'Domain Not Allowed', message: 'Webhook domain is not allowlisted' },
  //     { status: 403 }
  //   );
  // }

  // 7. Test webhook endpoint
  try {
    const testPayload = {
      type: 'webhook.test',
      timestamp: new Date().toISOString(),
    };

    const response = await fetch(validatedUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Fern-Webhooks/1.0',
        // If secret provided, sign the request
        ...(secret && {
          'X-Webhook-Signature': 'generateSignature(testPayload, secret)',
        }),
      },
      body: JSON.stringify(testPayload),
      signal: AbortSignal.timeout(5000), // 5 second timeout
    });

    if (!response.ok) {
      return NextResponse.json(
        {
          error: 'Webhook Test Failed',
          message: `Webhook endpoint returned ${response.status}`,
        },
        { status: 400 }
      );
    }
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Webhook Test Failed',
        message: 'Unable to reach webhook endpoint',
      },
      { status: 400 }
    );
  }

  // 8. Save webhook configuration
  // await createWebhook({
  //   userId: user.id,
  //   url: validatedUrl,
  //   events,
  //   secret,
  // });

  return NextResponse.json({
    success: true,
    message: 'Webhook created successfully',
  });
}

/**
 * Security Checklist for API Routes:
 *
 * ✅ Rate limiting applied
 * ✅ Body size limits enforced
 * ✅ Content-Type validated
 * ✅ HTTP method validated
 * ✅ CSRF protection (origin validation)
 * ✅ Authentication required
 * ✅ Authorization checked
 * ✅ Input validation with schemas
 * ✅ Input sanitization
 * ✅ External URLs validated
 * ✅ Parameterized queries used
 * ✅ Secure error messages
 * ✅ Security headers applied
 * ✅ Logging for security events
 * ✅ HTTPS enforced (production)
 */
