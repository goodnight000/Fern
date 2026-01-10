/**
 * Tests for secure-logger utility
 * Validates that sensitive data is properly redacted from logs
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { secureLogger } from '../secure-logger';

describe('secureLogger', () => {
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>;
  let consoleWarnSpy: ReturnType<typeof vi.spyOn>;
  let consoleInfoSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    consoleInfoSpy = vi.spyOn(console, 'info').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
    consoleWarnSpy.mockRestore();
    consoleInfoSpy.mockRestore();
  });

  describe('Sensitive field sanitization', () => {
    it('should redact password fields', () => {
      const data = {
        user: {
          email: 'user@example.com',
          password: 'secret123',
          name: 'John Doe',
        },
      };

      secureLogger.error('Test error', null, data);

      expect(consoleErrorSpy).toHaveBeenCalled();
      const loggedData = consoleErrorSpy.mock.calls[0][0];

      // Should redact password
      expect(JSON.stringify(loggedData)).toContain('[REDACTED]');
      expect(JSON.stringify(loggedData)).not.toContain('secret123');

      // Should keep non-sensitive fields
      expect(JSON.stringify(loggedData)).toContain('user@example.com');
      expect(JSON.stringify(loggedData)).toContain('John Doe');
    });

    it('should redact multiple sensitive fields', () => {
      const data = {
        password: 'secret_password_value',
        api_key: 'sk_live_123',
        token: 'bearer_token_value',
        access_token: 'access123',
        refresh_token: 'refresh123',
        secret: 'my_secret_value',
        username: 'john_doe', // Should NOT be redacted
      };

      secureLogger.error('Test error', null, data);

      const loggedData = JSON.stringify(consoleErrorSpy.mock.calls[0][0]);

      // Sensitive field VALUES should be redacted
      expect(loggedData).not.toContain('secret_password_value');
      expect(loggedData).not.toContain('sk_live_123');
      expect(loggedData).not.toContain('bearer_token_value');
      expect(loggedData).not.toContain('access123');
      expect(loggedData).not.toContain('refresh123');
      expect(loggedData).not.toContain('my_secret_value');

      // Non-sensitive fields should remain
      expect(loggedData).toContain('john_doe');
    });

    it('should redact nested sensitive fields', () => {
      const data = {
        user: {
          credentials: {
            password: 'secret',
            api_key: 'key123',
          },
          profile: {
            name: 'John',
          },
        },
      };

      secureLogger.error('Test error', null, data);

      const loggedData = JSON.stringify(consoleErrorSpy.mock.calls[0][0]);

      expect(loggedData).not.toContain('secret');
      expect(loggedData).not.toContain('key123');
      expect(loggedData).toContain('John');
      expect(loggedData).toContain('[REDACTED]');
    });

    it('should handle arrays with sensitive data', () => {
      const data = {
        users: [
          { name: 'Alice', password: 'secret1' },
          { name: 'Bob', token: 'token123' },
        ],
      };

      secureLogger.error('Test error', null, data);

      const loggedData = JSON.stringify(consoleErrorSpy.mock.calls[0][0]);

      expect(loggedData).not.toContain('secret1');
      expect(loggedData).not.toContain('token123');
      expect(loggedData).toContain('Alice');
      expect(loggedData).toContain('Bob');
    });
  });

  describe('Error message sanitization', () => {
    it('should redact password values from error messages', () => {
      secureLogger.error('Password check failed: password="secret123"');

      const loggedMessage = consoleErrorSpy.mock.calls[0][0].message;

      expect(loggedMessage).not.toContain('secret123');
      expect(loggedMessage).toContain('[REDACTED]');
    });

    it('should redact token values from error messages', () => {
      secureLogger.error('API call failed: token="bearer_abc123"');

      const loggedMessage = consoleErrorSpy.mock.calls[0][0].message;

      expect(loggedMessage).not.toContain('bearer_abc123');
      expect(loggedMessage).toContain('[REDACTED]');
    });
  });

  describe('Database error sanitization', () => {
    it('should sanitize database errors', () => {
      const dbError = {
        code: '23505',
        message: 'duplicate key value violates unique constraint "users_email_key"',
        details: 'Key (email)=(test@example.com) already exists.',
        hint: 'Check for existing records',
      };

      secureLogger.databaseError('Database operation failed', dbError);

      expect(consoleErrorSpy).toHaveBeenCalled();
      const loggedData = consoleErrorSpy.mock.calls[0][0];

      expect(loggedData.type).toBe('database');
      expect(loggedData.error.code).toBe('23505');
    });
  });

  describe('Log levels', () => {
    it('should log errors with error level', () => {
      secureLogger.error('Test error');

      expect(consoleErrorSpy).toHaveBeenCalled();
      const loggedData = consoleErrorSpy.mock.calls[0][0];
      expect(loggedData.level).toBe('error');
    });

    it('should log warnings with warn level', () => {
      secureLogger.warn('Test warning');

      expect(consoleWarnSpy).toHaveBeenCalled();
      const loggedData = consoleWarnSpy.mock.calls[0][0];
      expect(loggedData.level).toBe('warn');
    });

    it('should include timestamps in all logs', () => {
      secureLogger.error('Test error');

      const loggedData = consoleErrorSpy.mock.calls[0][0];
      expect(loggedData.timestamp).toBeDefined();
      expect(new Date(loggedData.timestamp).toString()).not.toBe('Invalid Date');
    });
  });

  describe('Depth limiting', () => {
    it('should limit object depth to prevent infinite recursion', () => {
      const deepObject: any = { level1: {} };
      let current = deepObject.level1;

      // Create a very deep nested object
      for (let i = 2; i <= 10; i++) {
        current[`level${i}`] = {};
        current = current[`level${i}`];
      }

      secureLogger.error('Deep object test', null, deepObject);

      const loggedData = JSON.stringify(consoleErrorSpy.mock.calls[0][0]);

      // Should contain depth limit message
      expect(loggedData).toContain('[Max depth exceeded]');
    });
  });

  describe('Validation error logging', () => {
    it('should log validation errors', () => {
      const validationErrors = {
        email: 'Invalid email format',
        age: 'Must be a positive number',
      };

      secureLogger.validationError('Validation failed', validationErrors);

      expect(consoleErrorSpy).toHaveBeenCalled();
      const loggedData = consoleErrorSpy.mock.calls[0][0];

      expect(loggedData.type).toBe('validation');
      expect(JSON.stringify(loggedData)).toContain('Invalid email format');
    });
  });

  describe('Edge cases', () => {
    it('should handle null and undefined values', () => {
      secureLogger.error('Test error', null, { value: null, other: undefined });

      expect(consoleErrorSpy).toHaveBeenCalled();
      // Should not throw error
    });

    it('should handle circular references gracefully', () => {
      const obj: any = { name: 'test' };
      obj.self = obj; // Create circular reference

      // Should not throw error
      expect(() => {
        secureLogger.error('Circular reference test', null, obj);
      }).not.toThrow();
    });

    it('should handle primitive types', () => {
      secureLogger.error('String error', 'simple string');
      secureLogger.error('Number error', 123);
      secureLogger.error('Boolean error', true);

      expect(consoleErrorSpy).toHaveBeenCalledTimes(3);
    });
  });
});
