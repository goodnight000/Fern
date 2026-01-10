/**
 * Tests for SQL sanitization utilities
 */

import {
  escapeSqlLikePattern,
  isSafeInput,
  sanitizeInput,
} from '../sql-sanitization';

describe('escapeSqlLikePattern', () => {
  it('should escape percent signs', () => {
    expect(escapeSqlLikePattern('test%data')).toBe('test\\%data');
    expect(escapeSqlLikePattern('100%')).toBe('100\\%');
    expect(escapeSqlLikePattern('%test%')).toBe('\\%test\\%');
  });

  it('should escape underscores', () => {
    expect(escapeSqlLikePattern('test_data')).toBe('test\\_data');
    expect(escapeSqlLikePattern('_private')).toBe('\\_private');
    expect(escapeSqlLikePattern('___')).toBe('\\_\\_\\_');
  });

  it('should escape backslashes', () => {
    expect(escapeSqlLikePattern('test\\data')).toBe('test\\\\data');
    expect(escapeSqlLikePattern('\\')).toBe('\\\\');
    expect(escapeSqlLikePattern('path\\to\\file')).toBe('path\\\\to\\\\file');
  });

  it('should escape multiple special characters', () => {
    expect(escapeSqlLikePattern('test_%data')).toBe('test\\_\\%data');
    expect(escapeSqlLikePattern('100%_test')).toBe('100\\%\\_test');
    expect(escapeSqlLikePattern('a\\b%c_d')).toBe('a\\\\b\\%c\\_d');
  });

  it('should handle empty strings', () => {
    expect(escapeSqlLikePattern('')).toBe('');
  });

  it('should not modify safe strings', () => {
    expect(escapeSqlLikePattern('test data')).toBe('test data');
    expect(escapeSqlLikePattern('hello123')).toBe('hello123');
    expect(escapeSqlLikePattern('user@example.com')).toBe('user@example.com');
  });

  it('should prevent SQL injection attempts', () => {
    // Attempt to use % as wildcard
    const malicious1 = "admin%' OR '1'='1";
    const escaped1 = escapeSqlLikePattern(malicious1);
    expect(escaped1).toBe("admin\\%' OR '1'='1");

    // Attempt to use _ as wildcard
    const malicious2 = "test_'; DROP TABLE users; --";
    const escaped2 = escapeSqlLikePattern(malicious2);
    expect(escaped2).toBe("test\\_'; DROP TABLE users; --");

    // Attempt to escape the escape character
    const malicious3 = "test\\%data";
    const escaped3 = escapeSqlLikePattern(malicious3);
    expect(escaped3).toBe("test\\\\\\%data");
  });
});

describe('isSafeInput', () => {
  it('should allow safe alphanumeric strings', () => {
    expect(isSafeInput('test123')).toBe(true);
    expect(isSafeInput('HelloWorld')).toBe(true);
    expect(isSafeInput('test data 123')).toBe(true);
  });

  it('should allow common punctuation', () => {
    expect(isSafeInput('user@example.com')).toBe(true);
    expect(isSafeInput('Hello, World!')).toBe(true);
    expect(isSafeInput('test-data_123')).toBe(true);
    expect(isSafeInput('100%')).toBe(true);
  });

  it('should allow unicode characters', () => {
    expect(isSafeInput('café')).toBe(true);
    expect(isSafeInput('привет')).toBe(true);
    expect(isSafeInput('日本語')).toBe(true);
  });

  it('should block single quotes', () => {
    expect(isSafeInput("test' OR '1'='1")).toBe(false);
    expect(isSafeInput("it's")).toBe(false);
  });

  it('should block double quotes', () => {
    expect(isSafeInput('test" OR "1"="1')).toBe(false);
    expect(isSafeInput('"quoted"')).toBe(false);
  });

  it('should block backticks', () => {
    expect(isSafeInput('test`command`')).toBe(false);
    expect(isSafeInput('`drop table`')).toBe(false);
  });

  it('should block semicolons', () => {
    expect(isSafeInput('test; DROP TABLE users')).toBe(false);
    expect(isSafeInput('a;b;c')).toBe(false);
  });

  it('should block SQL comment sequences', () => {
    expect(isSafeInput('test-- comment')).toBe(false);
    expect(isSafeInput('--comment')).toBe(false);
  });

  it('should block null bytes', () => {
    expect(isSafeInput('test\x00data')).toBe(false);
  });

  it('should handle empty strings', () => {
    expect(isSafeInput('')).toBe(true);
  });
});

describe('sanitizeInput', () => {
  it('should sanitize and escape safe input', () => {
    expect(sanitizeInput('test%data')).toBe('test\\%data');
    expect(sanitizeInput('test_data')).toBe('test\\_data');
  });

  it('should trim whitespace', () => {
    expect(sanitizeInput('  test  ')).toBe('test');
    expect(sanitizeInput('\ntest\t')).toBe('test');
  });

  it('should throw on dangerous characters', () => {
    expect(() => sanitizeInput("test' OR '1'='1")).toThrow(
      'Input contains invalid characters'
    );
    expect(() => sanitizeInput('test; DROP TABLE')).toThrow(
      'Input contains invalid characters'
    );
    expect(() => sanitizeInput('test-- comment')).toThrow(
      'Input contains invalid characters'
    );
  });

  it('should throw on excessive length', () => {
    const longString = 'a'.repeat(1001);
    expect(() => sanitizeInput(longString)).toThrow(
      'Input exceeds maximum length of 1000 characters'
    );
  });

  it('should respect custom max length', () => {
    expect(() => sanitizeInput('test', { maxLength: 3 })).toThrow(
      'Input exceeds maximum length of 3 characters'
    );
    expect(sanitizeInput('test', { maxLength: 10 })).toBe('test');
  });

  it('should allow wildcards when specified', () => {
    const input = 'test%data';
    expect(sanitizeInput(input, { allowWildcards: true })).toBe('test%data');
    expect(sanitizeInput(input, { allowWildcards: false })).toBe(
      'test\\%data'
    );
  });

  it('should handle empty strings', () => {
    expect(sanitizeInput('')).toBe('');
    expect(sanitizeInput('   ')).toBe('');
  });

  it('should handle complex safe strings', () => {
    expect(sanitizeInput('user@example.com')).toBe('user@example.com');
    expect(sanitizeInput('test-data-123')).toBe('test-data-123');
  });

  it('should prevent common SQL injection patterns', () => {
    // These should throw due to dangerous characters
    expect(() => sanitizeInput("admin' --")).toThrow();
    expect(() => sanitizeInput("' OR '1'='1")).toThrow();
    expect(() => sanitizeInput("; DROP TABLE users;")).toThrow();
    expect(() => sanitizeInput("test'; DELETE FROM data; --")).toThrow();
  });

  it('should handle unicode input safely', () => {
    expect(sanitizeInput('café')).toBe('café');
    expect(sanitizeInput('你好')).toBe('你好');
  });
});

describe('Integration scenarios', () => {
  it('should safely handle typical search queries', () => {
    const searches = ['John Doe', 'test@example.com', 'Company Inc.'];

    searches.forEach((search) => {
      const escaped = escapeSqlLikePattern(search);
      expect(escaped).toBeTruthy();
      // Should not contain unescaped wildcards
      expect(escaped.match(/[^\\]%/)).toBeFalsy();
      expect(escaped.match(/[^\\]_/)).toBeFalsy();
    });
  });

  it('should prevent pattern manipulation attacks', () => {
    // Attacker tries to match everything by injecting %
    const malicious = 'test%';
    const escaped = escapeSqlLikePattern(malicious);
    expect(escaped).toBe('test\\%');

    // In a real query: WHERE name ILIKE '%test\\%%'
    // This matches literal "test%" not "test" followed by anything
  });

  it('should prevent single character wildcard attacks', () => {
    // Attacker tries to match any single character with _
    const malicious = 'admin_';
    const escaped = escapeSqlLikePattern(malicious);
    expect(escaped).toBe('admin\\_');

    // In a real query: WHERE username ILIKE '%admin\\_%'
    // This matches literal "admin_" not "admin" followed by any character
  });

  it('should handle combined attack vectors', () => {
    const attack = "test_%' OR '1'='1-- ";
    const sanitized = escapeSqlLikePattern(attack);
    expect(sanitized).toBe("test\\_\\%' OR '1'='1-- ");

    // Even though we have SQL injection characters, they're now escaped
    // and won't be interpreted as wildcards
  });
});
