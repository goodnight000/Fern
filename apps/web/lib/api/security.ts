import { NextRequest, NextResponse } from 'next/server';

/**
 * Request body size limits (in bytes)
 */
export const BODY_SIZE_LIMITS = {
  /**
   * Default limit for API requests: 1MB
   */
  DEFAULT: 1024 * 1024, // 1MB

  /**
   * Limit for file uploads: 10MB
   */
  UPLOAD: 10 * 1024 * 1024, // 10MB

  /**
   * Limit for JSON payloads: 100KB
   */
  JSON: 100 * 1024, // 100KB

  /**
   * Limit for authentication requests: 10KB
   */
  AUTH: 10 * 1024, // 10KB
} as const;

/**
 * Validate request body size
 *
 * @param request - Next.js request object
 * @param maxSize - Maximum allowed size in bytes
 * @returns NextResponse if size exceeded, null otherwise
 */
export async function validateBodySize(
  request: NextRequest,
  maxSize: number = BODY_SIZE_LIMITS.DEFAULT
): Promise<NextResponse | null> {
  const contentLength = request.headers.get('content-length');

  if (contentLength) {
    const size = parseInt(contentLength, 10);

    if (isNaN(size)) {
      return NextResponse.json(
        {
          error: 'Bad Request',
          message: 'Invalid Content-Length header',
        },
        { status: 400 }
      );
    }

    if (size > maxSize) {
      return NextResponse.json(
        {
          error: 'Payload Too Large',
          message: `Request body size exceeds maximum allowed size of ${formatBytes(maxSize)}`,
          maxSize,
          receivedSize: size,
        },
        {
          status: 413,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    }
  }

  return null;
}

/**
 * Format bytes to human-readable string
 */
function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Validate Content-Type header
 *
 * @param request - Next.js request object
 * @param allowedTypes - Array of allowed content types
 * @returns NextResponse if validation fails, null otherwise
 */
export function validateContentType(
  request: NextRequest,
  allowedTypes: string[]
): NextResponse | null {
  const contentType = request.headers.get('content-type');

  if (!contentType) {
    return NextResponse.json(
      {
        error: 'Bad Request',
        message: 'Content-Type header is required',
      },
      { status: 400 }
    );
  }

  // Extract base content type (ignore charset and other parameters)
  const baseContentType = contentType.split(';')[0]?.trim().toLowerCase();

  const isAllowed = allowedTypes.some((type) => {
    const normalizedType = type.toLowerCase();
    return (
      baseContentType === normalizedType ||
      baseContentType?.startsWith(normalizedType)
    );
  });

  if (!isAllowed) {
    return NextResponse.json(
      {
        error: 'Unsupported Media Type',
        message: `Content-Type must be one of: ${allowedTypes.join(', ')}`,
        received: contentType,
      },
      { status: 415 }
    );
  }

  return null;
}

/**
 * Validate request method
 *
 * @param request - Next.js request object
 * @param allowedMethods - Array of allowed HTTP methods
 * @returns NextResponse if validation fails, null otherwise
 */
export function validateMethod(
  request: NextRequest,
  allowedMethods: string[]
): NextResponse | null {
  const method = request.method.toUpperCase();

  if (!allowedMethods.includes(method)) {
    return NextResponse.json(
      {
        error: 'Method Not Allowed',
        message: `Method ${method} is not allowed for this endpoint`,
        allowedMethods,
      },
      {
        status: 405,
        headers: {
          Allow: allowedMethods.join(', '),
        },
      }
    );
  }

  return null;
}

/**
 * Security headers configuration
 */
export const SECURITY_HEADERS = {
  /**
   * Prevents the page from being displayed in an iframe (clickjacking protection)
   */
  'X-Frame-Options': 'DENY',

  /**
   * Prevents MIME type sniffing
   */
  'X-Content-Type-Options': 'nosniff',

  /**
   * Enables XSS protection in legacy browsers
   */
  'X-XSS-Protection': '1; mode=block',

  /**
   * Controls how much referrer information is sent
   */
  'Referrer-Policy': 'strict-origin-when-cross-origin',

  /**
   * Controls which browser features can be used
   */
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',

  /**
   * Instructs browsers to only connect via HTTPS (uncomment when ready for production)
   * Note: Only enable this when you're fully ready for HTTPS-only traffic
   */
  // 'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
} as const;

/**
 * Content Security Policy configuration
 *
 * This is a restrictive CSP that should be customized based on your application's needs.
 * Add trusted sources as needed for scripts, styles, images, etc.
 */
export const CONTENT_SECURITY_POLICY = {
  'default-src': ["'self'"],
  'script-src': [
    "'self'",
    "'unsafe-eval'", // Required for Next.js development
    "'unsafe-inline'", // Consider removing in production with nonce-based CSP
  ],
  'style-src': ["'self'", "'unsafe-inline'"], // Consider removing unsafe-inline with nonce-based CSP
  'img-src': ["'self'", 'data:', 'https:', 'blob:'],
  'font-src': ["'self'", 'data:'],
  'connect-src': ["'self'", 'https://*.supabase.co', 'https://*.supabase.in'],
  'frame-ancestors': ["'none'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'"],
  'frame-src': ["'none'"],
  'object-src': ["'none'"],
} as const;

/**
 * Build CSP header value from policy object
 */
export function buildCSP(
  policy: Record<string, readonly string[]> = CONTENT_SECURITY_POLICY
): string {
  return Object.entries(policy)
    .map(([key, values]) => `${key} ${values.join(' ')}`)
    .join('; ');
}

/**
 * Apply security headers to a response
 */
export function applySecurityHeaders(
  response: NextResponse,
  includeCSP: boolean = false
): NextResponse {
  // Apply standard security headers
  Object.entries(SECURITY_HEADERS).forEach(([key, value]) => {
    response.headers.set(key, value);
  });

  // Optionally apply CSP
  if (includeCSP) {
    response.headers.set('Content-Security-Policy', buildCSP());
  }

  return response;
}

/**
 * Validate request origin for CSRF protection
 *
 * This validates that the Origin or Referer header matches the request host
 * for state-changing operations (POST, PUT, DELETE, PATCH).
 *
 * @param request - Next.js request object
 * @returns NextResponse if validation fails, null otherwise
 */
export function validateOrigin(request: NextRequest): NextResponse | null {
  const method = request.method.toUpperCase();

  // Only validate for state-changing methods
  if (!['POST', 'PUT', 'DELETE', 'PATCH'].includes(method)) {
    return null;
  }

  const origin = request.headers.get('origin');
  const referer = request.headers.get('referer');
  const host = request.headers.get('host');

  // Extract hostname from request
  const requestHost = host || request.nextUrl.host;

  // Check Origin header first (more reliable)
  if (origin) {
    try {
      const originUrl = new URL(origin);
      if (originUrl.host !== requestHost) {
        return NextResponse.json(
          {
            error: 'Forbidden',
            message: 'Invalid origin',
          },
          { status: 403 }
        );
      }
      return null;
    } catch {
      return NextResponse.json(
        {
          error: 'Bad Request',
          message: 'Invalid origin header',
        },
        { status: 400 }
      );
    }
  }

  // Fallback to Referer header
  if (referer) {
    try {
      const refererUrl = new URL(referer);
      if (refererUrl.host !== requestHost) {
        return NextResponse.json(
          {
            error: 'Forbidden',
            message: 'Invalid referer',
          },
          { status: 403 }
        );
      }
      return null;
    } catch {
      return NextResponse.json(
        {
          error: 'Bad Request',
          message: 'Invalid referer header',
        },
        { status: 400 }
      );
    }
  }

  // For API calls from same origin, we might not have Origin/Referer
  // This is acceptable for same-origin requests
  // For stricter CSRF protection, you could require these headers
  return null;
}

/**
 * Sanitize string input to prevent XSS
 *
 * This is a basic sanitization function. For production use,
 * consider using a library like DOMPurify for comprehensive XSS prevention.
 *
 * @param input - Input string to sanitize
 * @returns Sanitized string
 */
export function sanitizeString(input: string): string {
  return input
    .replace(/[<>]/g, '') // Remove angle brackets
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+\s*=/gi, '') // Remove event handlers
    .trim();
}

/**
 * Validate and sanitize URL
 *
 * @param url - URL to validate
 * @param allowedProtocols - Array of allowed protocols
 * @returns Validated URL or null if invalid
 */
export function validateUrl(
  url: string,
  allowedProtocols: string[] = ['https:', 'http:']
): string | null {
  try {
    const parsed = new URL(url);

    if (!allowedProtocols.includes(parsed.protocol)) {
      return null;
    }

    // Prevent SSRF to internal networks
    const hostname = parsed.hostname.toLowerCase();

    // Block localhost and private IP ranges
    const blockedHosts = [
      'localhost',
      '127.0.0.1',
      '0.0.0.0',
      '::1',
      'metadata.google.internal', // GCP metadata service
      '169.254.169.254', // AWS/Azure metadata service
    ];

    if (blockedHosts.includes(hostname)) {
      return null;
    }

    // Block private IP ranges (basic check)
    if (
      hostname.startsWith('10.') ||
      hostname.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(hostname)
    ) {
      return null;
    }

    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Generate a random nonce for CSP
 */
export function generateNonce(): string {
  const crypto = require('crypto');
  return crypto.randomBytes(16).toString('base64');
}

/**
 * API security middleware options
 */
export interface ApiSecurityOptions {
  /**
   * Maximum request body size in bytes
   */
  maxBodySize?: number;

  /**
   * Allowed content types
   */
  allowedContentTypes?: string[];

  /**
   * Allowed HTTP methods
   */
  allowedMethods?: string[];

  /**
   * Enable origin validation for CSRF protection
   */
  validateOrigin?: boolean;

  /**
   * Apply security headers
   */
  applySecurityHeaders?: boolean;
}

/**
 * Comprehensive API security validation
 *
 * @example
 * ```typescript
 * export async function POST(request: NextRequest) {
 *   const securityCheck = await validateApiSecurity(request, {
 *     maxBodySize: BODY_SIZE_LIMITS.JSON,
 *     allowedContentTypes: ['application/json'],
 *     allowedMethods: ['POST'],
 *     validateOrigin: true,
 *   });
 *
 *   if (securityCheck) {
 *     return securityCheck;
 *   }
 *
 *   // Handle request...
 * }
 * ```
 */
export async function validateApiSecurity(
  request: NextRequest,
  options: ApiSecurityOptions = {}
): Promise<NextResponse | null> {
  const {
    maxBodySize = BODY_SIZE_LIMITS.DEFAULT,
    allowedContentTypes,
    allowedMethods,
    validateOrigin: shouldValidateOrigin = false,
  } = options;

  // Validate HTTP method
  if (allowedMethods) {
    const methodError = validateMethod(request, allowedMethods);
    if (methodError) return methodError;
  }

  // Validate Content-Type for requests with body
  if (allowedContentTypes && ['POST', 'PUT', 'PATCH'].includes(request.method)) {
    const contentTypeError = validateContentType(request, allowedContentTypes);
    if (contentTypeError) return contentTypeError;
  }

  // Validate body size
  const bodySizeError = await validateBodySize(request, maxBodySize);
  if (bodySizeError) return bodySizeError;

  // Validate origin for CSRF protection
  if (shouldValidateOrigin) {
    const originError = validateOrigin(request);
    if (originError) return originError;
  }

  return null;
}
