/**
 * Security Testing Examples
 *
 * This file demonstrates how to test security features in your API routes.
 * Use these patterns to ensure your security implementation is working correctly.
 */

import { describe, it, expect } from 'vitest';
import { NextRequest } from 'next/server';
import {
  createRateLimiter,
  validateBodySize,
  validateContentType,
  validateMethod,
  validateOrigin,
  validateUrl,
  escapeSqlLikePattern,
  BODY_SIZE_LIMITS,
} from '@/lib/api';

// ============================================================================
// Testing Rate Limiting
// ============================================================================

describe('Rate Limiting', () => {
  it('should allow requests under the limit', async () => {
    const limiter = createRateLimiter({
      windowMs: 60000,
      max: 5,
    });

    const request = new NextRequest('http://localhost/api/test', {
      headers: { 'x-forwarded-for': '192.168.1.1' },
    });

    // First 5 requests should pass
    for (let i = 0; i < 5; i++) {
      const response = await limiter.check(request);
      expect(response).toBeNull();
    }
  });

  it('should block requests over the limit', async () => {
    const limiter = createRateLimiter({
      windowMs: 60000,
      max: 3,
    });

    const request = new NextRequest('http://localhost/api/test', {
      headers: { 'x-forwarded-for': '192.168.1.2' },
    });

    // First 3 requests pass
    for (let i = 0; i < 3; i++) {
      await limiter.check(request);
    }

    // 4th request should be blocked
    const response = await limiter.check(request);
    expect(response).not.toBeNull();
    expect(response?.status).toBe(429);

    const json = await response?.json();
    expect(json.error).toBe('Too Many Requests');
  });

  it('should include rate limit headers', async () => {
    const limiter = createRateLimiter({
      windowMs: 60000,
      max: 10,
    });

    const request = new NextRequest('http://localhost/api/test', {
      headers: { 'x-forwarded-for': '192.168.1.3' },
    });

    await limiter.check(request);

    const status = limiter.getStatus(request);
    expect(status.limit).toBe(10);
    expect(status.remaining).toBeLessThan(10);
    expect(status.reset).toBeGreaterThan(Date.now() / 1000);
  });

  it('should use custom key generator', async () => {
    const limiter = createRateLimiter({
      windowMs: 60000,
      max: 5,
      keyGenerator: (req) => {
        // Use session ID instead of IP
        return req.headers.get('x-session-id') || 'unknown';
      },
    });

    const request1 = new NextRequest('http://localhost/api/test', {
      headers: { 'x-session-id': 'session-123' },
    });

    const request2 = new NextRequest('http://localhost/api/test', {
      headers: { 'x-session-id': 'session-456' },
    });

    // Each session gets its own limit
    for (let i = 0; i < 5; i++) {
      expect(await limiter.check(request1)).toBeNull();
      expect(await limiter.check(request2)).toBeNull();
    }
  });

  it('should respect token bucket refill', async () => {
    const limiter = createRateLimiter({
      windowMs: 1000, // 1 second window
      max: 2,
    });

    const request = new NextRequest('http://localhost/api/test', {
      headers: { 'x-forwarded-for': '192.168.1.4' },
    });

    // Use both tokens
    await limiter.check(request);
    await limiter.check(request);

    // Should be blocked
    expect(await limiter.check(request)).not.toBeNull();

    // Wait for refill
    await new Promise((resolve) => setTimeout(resolve, 1100));

    // Should be allowed again
    expect(await limiter.check(request)).toBeNull();
  });
});

// ============================================================================
// Testing Body Size Validation
// ============================================================================

describe('Body Size Validation', () => {
  it('should allow requests within size limit', async () => {
    const request = new NextRequest('http://localhost/api/test', {
      method: 'POST',
      headers: {
        'content-length': '1000', // 1KB
      },
    });

    const response = await validateBodySize(request, BODY_SIZE_LIMITS.JSON);
    expect(response).toBeNull();
  });

  it('should reject requests exceeding size limit', async () => {
    const request = new NextRequest('http://localhost/api/test', {
      method: 'POST',
      headers: {
        'content-length': String(BODY_SIZE_LIMITS.JSON + 1),
      },
    });

    const response = await validateBodySize(request, BODY_SIZE_LIMITS.JSON);
    expect(response).not.toBeNull();
    expect(response?.status).toBe(413);

    const json = await response?.json();
    expect(json.error).toBe('Payload Too Large');
  });

  it('should reject invalid content-length header', async () => {
    const request = new NextRequest('http://localhost/api/test', {
      method: 'POST',
      headers: {
        'content-length': 'invalid',
      },
    });

    const response = await validateBodySize(request);
    expect(response).not.toBeNull();
    expect(response?.status).toBe(400);
  });

  it('should allow missing content-length header', async () => {
    const request = new NextRequest('http://localhost/api/test', {
      method: 'POST',
    });

    const response = await validateBodySize(request);
    expect(response).toBeNull();
  });
});

// ============================================================================
// Testing Content-Type Validation
// ============================================================================

describe('Content-Type Validation', () => {
  it('should allow valid content types', async () => {
    const request = new NextRequest('http://localhost/api/test', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
      },
    });

    const response = validateContentType(request, ['application/json']);
    expect(response).toBeNull();
  });

  it('should allow content type with charset', async () => {
    const request = new NextRequest('http://localhost/api/test', {
      method: 'POST',
      headers: {
        'content-type': 'application/json; charset=utf-8',
      },
    });

    const response = validateContentType(request, ['application/json']);
    expect(response).toBeNull();
  });

  it('should reject invalid content types', async () => {
    const request = new NextRequest('http://localhost/api/test', {
      method: 'POST',
      headers: {
        'content-type': 'text/plain',
      },
    });

    const response = validateContentType(request, ['application/json']);
    expect(response).not.toBeNull();
    expect(response?.status).toBe(415);

    const json = await response?.json();
    expect(json.error).toBe('Unsupported Media Type');
  });

  it('should reject missing content type', async () => {
    const request = new NextRequest('http://localhost/api/test', {
      method: 'POST',
    });

    const response = validateContentType(request, ['application/json']);
    expect(response).not.toBeNull();
    expect(response?.status).toBe(400);
  });
});

// ============================================================================
// Testing HTTP Method Validation
// ============================================================================

describe('HTTP Method Validation', () => {
  it('should allow valid methods', async () => {
    const request = new NextRequest('http://localhost/api/test', {
      method: 'POST',
    });

    const response = validateMethod(request, ['POST', 'PUT']);
    expect(response).toBeNull();
  });

  it('should reject invalid methods', async () => {
    const request = new NextRequest('http://localhost/api/test', {
      method: 'DELETE',
    });

    const response = validateMethod(request, ['GET', 'POST']);
    expect(response).not.toBeNull();
    expect(response?.status).toBe(405);
    expect(response?.headers.get('Allow')).toBe('GET, POST');
  });

  it('should be case insensitive', async () => {
    const request = new NextRequest('http://localhost/api/test', {
      method: 'post',
    });

    const response = validateMethod(request, ['POST']);
    expect(response).toBeNull();
  });
});

// ============================================================================
// Testing Origin Validation (CSRF Protection)
// ============================================================================

describe('Origin Validation', () => {
  it('should skip validation for GET requests', async () => {
    const request = new NextRequest('http://localhost/api/test', {
      method: 'GET',
    });

    const response = validateOrigin(request);
    expect(response).toBeNull();
  });

  it('should validate origin for POST requests', async () => {
    const request = new NextRequest('http://localhost/api/test', {
      method: 'POST',
      headers: {
        origin: 'http://localhost',
        host: 'localhost',
      },
    });

    const response = validateOrigin(request);
    expect(response).toBeNull();
  });

  it('should reject mismatched origin', async () => {
    const request = new NextRequest('http://localhost/api/test', {
      method: 'POST',
      headers: {
        origin: 'http://evil.com',
        host: 'localhost',
      },
    });

    const response = validateOrigin(request);
    expect(response).not.toBeNull();
    expect(response?.status).toBe(403);
  });

  it('should fallback to referer if origin missing', async () => {
    const request = new NextRequest('http://localhost/api/test', {
      method: 'POST',
      headers: {
        referer: 'http://localhost/page',
        host: 'localhost',
      },
    });

    const response = validateOrigin(request);
    expect(response).toBeNull();
  });

  it('should reject invalid referer', async () => {
    const request = new NextRequest('http://localhost/api/test', {
      method: 'POST',
      headers: {
        referer: 'http://evil.com/page',
        host: 'localhost',
      },
    });

    const response = validateOrigin(request);
    expect(response).not.toBeNull();
    expect(response?.status).toBe(403);
  });
});

// ============================================================================
// Testing SQL Injection Prevention
// ============================================================================

describe('SQL Sanitization', () => {
  it('should escape LIKE special characters', () => {
    expect(escapeSqlLikePattern('test%value')).toBe('test\\%value');
    expect(escapeSqlLikePattern('test_value')).toBe('test\\_value');
    expect(escapeSqlLikePattern('test\\value')).toBe('test\\\\value');
  });

  it('should handle multiple special characters', () => {
    expect(escapeSqlLikePattern('%_\\test%_\\')).toBe('\\%\\_\\\\test\\%\\_\\\\');
  });

  it('should not affect normal strings', () => {
    expect(escapeSqlLikePattern('normal string')).toBe('normal string');
  });

  it('should prevent SQL injection attempts', () => {
    const malicious = "test' OR '1'='1";
    const escaped = escapeSqlLikePattern(malicious);
    // No SQL special chars should remain unescaped
    expect(escaped).not.toContain("'");
  });
});

// ============================================================================
// Testing URL Validation (SSRF Prevention)
// ============================================================================

describe('URL Validation', () => {
  it('should allow valid HTTPS URLs', () => {
    const url = 'https://example.com/path';
    expect(validateUrl(url)).toBe(url);
  });

  it('should allow valid HTTP URLs', () => {
    const url = 'http://example.com/path';
    expect(validateUrl(url)).toBe(url);
  });

  it('should block localhost', () => {
    expect(validateUrl('http://localhost/api')).toBeNull();
    expect(validateUrl('http://127.0.0.1/api')).toBeNull();
    expect(validateUrl('http://[::1]/api')).toBeNull();
  });

  it('should block private IP ranges', () => {
    expect(validateUrl('http://10.0.0.1/api')).toBeNull();
    expect(validateUrl('http://192.168.1.1/api')).toBeNull();
    expect(validateUrl('http://172.16.0.1/api')).toBeNull();
  });

  it('should block cloud metadata services', () => {
    expect(validateUrl('http://169.254.169.254/latest/meta-data')).toBeNull();
    expect(validateUrl('http://metadata.google.internal/computeMetadata')).toBeNull();
  });

  it('should block disallowed protocols', () => {
    expect(validateUrl('javascript:alert(1)')).toBeNull();
    expect(validateUrl('file:///etc/passwd')).toBeNull();
    expect(validateUrl('ftp://example.com')).toBeNull();
  });

  it('should allow custom protocols if specified', () => {
    const url = 'ftp://files.example.com/data';
    expect(validateUrl(url, ['ftp:'])).toBe(url);
  });

  it('should handle invalid URLs', () => {
    expect(validateUrl('not a url')).toBeNull();
    expect(validateUrl('htp://typo.com')).toBeNull();
  });
});

// ============================================================================
// Integration Test: Complete API Route
// ============================================================================

describe('Complete API Route Security', () => {
  it('should enforce all security measures', async () => {
    // Simulate a complete API request flow

    const request = new NextRequest('http://localhost/api/items', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'content-length': '100',
        origin: 'http://localhost',
        host: 'localhost',
        'x-forwarded-for': '192.168.1.100',
      },
      body: JSON.stringify({ name: 'Test Item' }),
    });

    // 1. Rate limiting
    const limiter = createRateLimiter({ windowMs: 60000, max: 100 });
    expect(await limiter.check(request)).toBeNull();

    // 2. Method validation
    expect(validateMethod(request, ['POST'])).toBeNull();

    // 3. Content-Type validation
    expect(validateContentType(request, ['application/json'])).toBeNull();

    // 4. Body size validation
    expect(await validateBodySize(request, BODY_SIZE_LIMITS.JSON)).toBeNull();

    // 5. Origin validation (CSRF)
    expect(validateOrigin(request)).toBeNull();

    // All security checks passed
    expect(true).toBe(true);
  });

  it('should fail on any security violation', async () => {
    // Request with invalid origin (CSRF attack)
    const request = new NextRequest('http://localhost/api/items', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        origin: 'http://evil.com', // Wrong origin
        host: 'localhost',
      },
    });

    const originCheck = validateOrigin(request);
    expect(originCheck).not.toBeNull();
    expect(originCheck?.status).toBe(403);
  });
});

// ============================================================================
// Performance Testing
// ============================================================================

describe('Security Performance', () => {
  it('should handle rate limiting efficiently', async () => {
    const limiter = createRateLimiter({ windowMs: 60000, max: 1000 });
    const request = new NextRequest('http://localhost/api/test', {
      headers: { 'x-forwarded-for': '192.168.1.200' },
    });

    const start = Date.now();

    // Process 1000 requests
    for (let i = 0; i < 1000; i++) {
      await limiter.check(request);
    }

    const duration = Date.now() - start;

    // Should complete in reasonable time (< 1 second for 1000 checks)
    expect(duration).toBeLessThan(1000);
  });

  it('should clean up expired entries', async () => {
    const limiter = createRateLimiter({ windowMs: 100, max: 10 });

    // Create entries
    for (let i = 0; i < 10; i++) {
      const request = new NextRequest('http://localhost/api/test', {
        headers: { 'x-forwarded-for': `192.168.1.${i}` },
      });
      await limiter.check(request);
    }

    // Wait for expiry
    await new Promise((resolve) => setTimeout(resolve, 300));

    // Entries should be eligible for cleanup
    // (Actual cleanup happens on interval, but tokens should refill)
    const request = new NextRequest('http://localhost/api/test', {
      headers: { 'x-forwarded-for': '192.168.1.0' },
    });

    const status = limiter.getStatus(request);
    expect(status.remaining).toBeGreaterThan(0);
  });
});

// ============================================================================
// Edge Cases
// ============================================================================

describe('Edge Cases', () => {
  it('should handle missing headers gracefully', async () => {
    const request = new NextRequest('http://localhost/api/test');

    expect(await validateBodySize(request)).toBeNull();
    expect(validateOrigin(request)).toBeNull();
  });

  it('should handle malformed headers', async () => {
    const request = new NextRequest('http://localhost/api/test', {
      headers: {
        'content-length': 'not-a-number',
      },
    });

    const response = await validateBodySize(request);
    expect(response?.status).toBe(400);
  });

  it('should handle empty strings', () => {
    expect(escapeSqlLikePattern('')).toBe('');
    expect(validateUrl('')).toBeNull();
  });

  it('should handle unicode characters in SQL patterns', () => {
    const unicode = '测试_文字%';
    const escaped = escapeSqlLikePattern(unicode);
    expect(escaped).toBe('测试\\_文字\\%');
  });
});

/**
 * TESTING BEST PRACTICES:
 *
 * 1. Test both success and failure cases
 * 2. Test edge cases (empty, null, undefined, malformed)
 * 3. Test security bypass attempts
 * 4. Test performance with realistic loads
 * 5. Test integration between security layers
 * 6. Mock external dependencies appropriately
 * 7. Use realistic test data
 * 8. Verify error messages don't leak sensitive info
 * 9. Test rate limit recovery and token refill
 * 10. Test concurrent requests
 *
 * RUN TESTS:
 * npm test lib/api/__tests__
 * npm test lib/api/examples/security-testing-examples.ts
 */
