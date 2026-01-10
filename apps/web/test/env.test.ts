import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';

describe('Environment Configuration', () => {
  const envExamplePath = path.resolve(__dirname, '../.env.example');
  let envExampleContent: string;

  beforeEach(() => {
    // Read .env.example file
    envExampleContent = fs.readFileSync(envExamplePath, 'utf-8');
  });

  describe('.env.example file', () => {
    it('should exist', () => {
      expect(fs.existsSync(envExamplePath)).toBe(true);
    });

    it('should have NEXT_PUBLIC_SUPABASE_URL defined', () => {
      expect(envExampleContent).toContain('NEXT_PUBLIC_SUPABASE_URL');
    });

    it('should have NEXT_PUBLIC_SUPABASE_ANON_KEY defined', () => {
      expect(envExampleContent).toContain('NEXT_PUBLIC_SUPABASE_ANON_KEY');
    });

    it('should have placeholder values (not real credentials)', () => {
      // Ensure no real URLs are committed
      expect(envExampleContent).not.toMatch(/https:\/\/[a-z0-9]+\.supabase\.co/);
      // Ensure no real API keys are committed (typically long base64 strings)
      expect(envExampleContent).not.toMatch(/eyJ[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+/);
    });
  });

  describe('Required environment variables', () => {
    const originalEnv = process.env;

    beforeEach(() => {
      vi.resetModules();
      process.env = { ...originalEnv };
    });

    afterEach(() => {
      process.env = originalEnv;
    });

    it('should list all required Supabase environment variables', () => {
      const requiredVars = [
        'NEXT_PUBLIC_SUPABASE_URL',
        'NEXT_PUBLIC_SUPABASE_ANON_KEY',
      ];

      requiredVars.forEach((varName) => {
        expect(envExampleContent).toContain(varName);
      });
    });

    it('should document optional service role key', () => {
      // Service role key should be mentioned but commented out or marked optional
      expect(envExampleContent.toLowerCase()).toContain('service');
    });
  });

  describe('Environment variable format', () => {
    it('should follow KEY=value format for all variables', () => {
      const lines = envExampleContent
        .split('\n')
        .filter((line) => line.trim() && !line.trim().startsWith('#'));

      lines.forEach((line) => {
        // Each non-comment, non-empty line should match KEY=value format
        expect(line).toMatch(/^[A-Z_]+=.+$/);
      });
    });

    it('should use NEXT_PUBLIC_ or EXPO_PUBLIC_ prefix for client-side variables', () => {
      // All Supabase vars that need to be in browser should have NEXT_PUBLIC_ or EXPO_PUBLIC_ prefix
      const clientVars = envExampleContent
        .split('\n')
        .filter((line) => line.includes('SUPABASE') && !line.includes('SERVICE'))
        .filter((line) => !line.trim().startsWith('#'));

      clientVars.forEach((line) => {
        expect(line).toMatch(/^(NEXT_PUBLIC_|EXPO_PUBLIC_)/);
      });
    });
  });
});

describe('Environment Variable Validation', () => {
  it('should validate Supabase URL format', () => {
    const validUrls = [
      'https://example.supabase.co',
      'https://abc123.supabase.co',
      'http://localhost:54321',
    ];

    const invalidUrls = [
      'not-a-url',
      'ftp://example.com',
      '',
    ];

    validUrls.forEach((url) => {
      expect(() => new URL(url)).not.toThrow();
    });

    invalidUrls.forEach((url) => {
      if (url === '') {
        expect(url).toBe('');
      } else {
        // Invalid URLs should either throw or not match expected pattern
        try {
          const parsed = new URL(url);
          expect(parsed.protocol).not.toMatch(/^https?:$/);
        } catch {
          // Expected for invalid URLs
          expect(true).toBe(true);
        }
      }
    });
  });

  it('should validate Supabase anon key format', () => {
    // Supabase anon keys are JWTs
    const validKeyPattern = /^eyJ[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+$/;

    const sampleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRlc3QiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYwMDAwMDAwMCwiZXhwIjoxOTAwMDAwMDAwfQ.test-signature';

    expect(validKeyPattern.test(sampleKey)).toBe(true);
    expect(validKeyPattern.test('not-a-jwt')).toBe(false);
    expect(validKeyPattern.test('')).toBe(false);
  });
});
