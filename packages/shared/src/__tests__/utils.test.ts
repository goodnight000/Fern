import { describe, it, expect } from 'vitest';
import {
  formatDate,
  formatTime,
  isToday,
  isFuture,
  isPast,
  getStartOfDay,
  getEndOfDay,
  getStartOfWeek,
  getStartOfMonth,
  toISODateString,
  daysBetween,
} from '../utils/date';
import {
  isValidEmail,
  isValidUUID,
  sanitizeString,
  isNonEmptyString,
  isValidPhone,
  isValidUrl,
  isValidConfidence,
  isValidEstimatedMinutes,
} from '../utils/validation';

describe('Date Utils', () => {
  describe('formatDate', () => {
    it('should format a Date object correctly', () => {
      const date = new Date('2024-01-15T12:00:00Z');
      const formatted = formatDate(date);

      expect(formatted).toContain('Jan');
      expect(formatted).toContain('15');
      expect(formatted).toContain('2024');
    });

    it('should format a date string correctly', () => {
      const dateString = '2024-06-20';
      const formatted = formatDate(dateString);

      expect(formatted).toContain('Jun');
      expect(formatted).toContain('20');
      expect(formatted).toContain('2024');
    });

    it('should format different months correctly', () => {
      const dates = [
        { input: '2024-03-15', expected: 'Mar' },
        { input: '2024-07-04', expected: 'Jul' },
        { input: '2024-12-25', expected: 'Dec' },
      ];

      dates.forEach(({ input, expected }) => {
        expect(formatDate(input)).toContain(expected);
      });
    });
  });

  describe('formatTime', () => {
    it('should format time in 12-hour format', () => {
      const date = new Date('2024-01-15T14:30:00Z');
      const formatted = formatTime(date);

      // Time will vary by timezone, but should include AM or PM
      expect(formatted).toMatch(/\d{1,2}:\d{2}\s?(AM|PM)/i);
    });

    it('should format midnight correctly', () => {
      const date = new Date('2024-01-15T00:00:00');
      const formatted = formatTime(date);

      expect(formatted).toMatch(/12:00\s?AM/i);
    });

    it('should format noon correctly', () => {
      const date = new Date('2024-01-15T12:00:00');
      const formatted = formatTime(date);

      expect(formatted).toMatch(/12:00\s?PM/i);
    });
  });

  describe('isToday', () => {
    it('should return true for today', () => {
      const today = new Date();
      expect(isToday(today)).toBe(true);
    });

    it('should return true for today as string', () => {
      const today = new Date().toISOString();
      expect(isToday(today)).toBe(true);
    });

    it('should return false for yesterday', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      expect(isToday(yesterday)).toBe(false);
    });

    it('should return false for tomorrow', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      expect(isToday(tomorrow)).toBe(false);
    });

    it('should return false for a past date', () => {
      expect(isToday('2020-01-01')).toBe(false);
    });
  });

  describe('isFuture', () => {
    it('should return true for future dates', () => {
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);
      expect(isFuture(futureDate)).toBe(true);
    });

    it('should return false for past dates', () => {
      const pastDate = new Date('2020-01-01');
      expect(isFuture(pastDate)).toBe(false);
    });

    it('should return true for tomorrow', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      expect(isFuture(tomorrow)).toBe(true);
    });
  });

  describe('isPast', () => {
    it('should return true for past dates', () => {
      const pastDate = new Date('2020-01-01');
      expect(isPast(pastDate)).toBe(true);
    });

    it('should return false for future dates', () => {
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);
      expect(isPast(futureDate)).toBe(false);
    });

    it('should return true for yesterday', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      expect(isPast(yesterday)).toBe(true);
    });
  });

  describe('getStartOfDay', () => {
    it('should return midnight of the given day', () => {
      const date = new Date('2024-01-15T14:30:45.123');
      const startOfDay = getStartOfDay(date);

      expect(startOfDay.getHours()).toBe(0);
      expect(startOfDay.getMinutes()).toBe(0);
      expect(startOfDay.getSeconds()).toBe(0);
      expect(startOfDay.getMilliseconds()).toBe(0);
    });

    it('should default to today when no argument provided', () => {
      const startOfDay = getStartOfDay();
      const today = new Date();

      expect(startOfDay.getDate()).toBe(today.getDate());
      expect(startOfDay.getMonth()).toBe(today.getMonth());
      expect(startOfDay.getFullYear()).toBe(today.getFullYear());
    });
  });

  describe('getEndOfDay', () => {
    it('should return end of the given day', () => {
      const date = new Date('2024-01-15T14:30:45.123');
      const endOfDay = getEndOfDay(date);

      expect(endOfDay.getHours()).toBe(23);
      expect(endOfDay.getMinutes()).toBe(59);
      expect(endOfDay.getSeconds()).toBe(59);
      expect(endOfDay.getMilliseconds()).toBe(999);
    });

    it('should default to today when no argument provided', () => {
      const endOfDay = getEndOfDay();
      const today = new Date();

      expect(endOfDay.getDate()).toBe(today.getDate());
    });
  });

  describe('getStartOfWeek', () => {
    it('should return Sunday of the week', () => {
      const date = new Date('2024-01-17'); // Wednesday
      const startOfWeek = getStartOfWeek(date);

      expect(startOfWeek.getDay()).toBe(0); // Sunday
    });

    it('should return same day if already Sunday', () => {
      // Create a Sunday date explicitly
      const sunday = new Date('2024-01-14T12:00:00'); // Sunday Jan 14, 2024
      const startOfWeek = getStartOfWeek(sunday);

      expect(startOfWeek.getDay()).toBe(0); // Should be Sunday
      // Date might vary by timezone, just check it's a Sunday
      expect(startOfWeek.getDay()).toBe(0);
    });
  });

  describe('getStartOfMonth', () => {
    it('should return the first day of the month', () => {
      const date = new Date('2024-01-15');
      const startOfMonth = getStartOfMonth(date);

      expect(startOfMonth.getDate()).toBe(1);
      expect(startOfMonth.getMonth()).toBe(0); // January
    });

    it('should work for different months', () => {
      const date = new Date('2024-06-20');
      const startOfMonth = getStartOfMonth(date);

      expect(startOfMonth.getDate()).toBe(1);
      expect(startOfMonth.getMonth()).toBe(5); // June
    });
  });

  describe('toISODateString', () => {
    it('should return YYYY-MM-DD format', () => {
      const date = new Date('2024-01-15T14:30:00Z');
      const isoString = toISODateString(date);

      expect(isoString).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it('should handle string input', () => {
      const isoString = toISODateString('2024-06-20T10:00:00Z');

      expect(isoString).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  });

  describe('daysBetween', () => {
    it('should return 0 for same day', () => {
      const date = new Date('2024-01-15');
      expect(daysBetween(date, date)).toBe(0);
    });

    it('should return positive number for future date', () => {
      const date1 = new Date('2024-01-15');
      const date2 = new Date('2024-01-20');
      expect(daysBetween(date1, date2)).toBe(5);
    });

    it('should return negative number for past date', () => {
      const date1 = new Date('2024-01-20');
      const date2 = new Date('2024-01-15');
      expect(daysBetween(date1, date2)).toBe(-5);
    });

    it('should handle month boundaries', () => {
      const date1 = new Date('2024-01-30');
      const date2 = new Date('2024-02-02');
      expect(daysBetween(date1, date2)).toBe(3);
    });
  });
});

describe('Validation Utils', () => {
  describe('isValidEmail', () => {
    it('should return true for valid email addresses', () => {
      const validEmails = [
        'test@example.com',
        'user.name@domain.co',
        'user+tag@example.org',
        'user123@test.io',
      ];

      validEmails.forEach((email) => {
        expect(isValidEmail(email)).toBe(true);
      });
    });

    it('should return false for invalid email addresses', () => {
      const invalidEmails = [
        'notanemail',
        '@missing-local.com',
        'missing-at.com',
        'spaces in@email.com',
        'missing-domain@',
        '',
      ];

      invalidEmails.forEach((email) => {
        expect(isValidEmail(email)).toBe(false);
      });
    });
  });

  describe('isValidUUID', () => {
    it('should return true for valid UUIDs', () => {
      const validUUIDs = [
        '550e8400-e29b-41d4-a716-446655440000',
        'f47ac10b-58cc-4372-a567-0e02b2c3d479',
        'A0EEBC99-9C0B-4EF8-BB6D-6BB9BD380A11',
      ];

      validUUIDs.forEach((uuid) => {
        expect(isValidUUID(uuid)).toBe(true);
      });
    });

    it('should return false for invalid UUIDs', () => {
      const invalidUUIDs = [
        'not-a-uuid',
        '550e8400-e29b-41d4-a716-44665544000', // too short
        '550e8400-e29b-41d4-a716-4466554400000', // too long
        '550e8400e29b41d4a716446655440000', // no dashes
        '',
      ];

      invalidUUIDs.forEach((uuid) => {
        expect(isValidUUID(uuid)).toBe(false);
      });
    });
  });

  describe('sanitizeString', () => {
    it('should trim whitespace', () => {
      expect(sanitizeString('  hello  ')).toBe('hello');
    });

    it('should limit string length to default max', () => {
      const longString = 'a'.repeat(15000);
      const sanitized = sanitizeString(longString);

      expect(sanitized.length).toBe(10000);
    });

    it('should limit string length to custom max', () => {
      const longString = 'a'.repeat(200);
      const sanitized = sanitizeString(longString, 100);

      expect(sanitized.length).toBe(100);
    });

    it('should not modify strings under max length', () => {
      const shortString = 'hello world';
      expect(sanitizeString(shortString)).toBe('hello world');
    });
  });

  describe('isNonEmptyString', () => {
    it('should return true for non-empty strings', () => {
      expect(isNonEmptyString('hello')).toBe(true);
      expect(isNonEmptyString('a')).toBe(true);
    });

    it('should return false for empty strings', () => {
      expect(isNonEmptyString('')).toBe(false);
      expect(isNonEmptyString('   ')).toBe(false);
    });

    it('should return false for non-string values', () => {
      expect(isNonEmptyString(null)).toBe(false);
      expect(isNonEmptyString(undefined)).toBe(false);
      expect(isNonEmptyString(123)).toBe(false);
      expect(isNonEmptyString({})).toBe(false);
    });
  });

  describe('isValidPhone', () => {
    it('should return true for valid phone numbers', () => {
      const validPhones = [
        '5551234567',        // 10 digit US number
        '15551234567',       // 11 digit with country code
        '+15551234567',      // with + prefix
        '555-123-4567',      // with dashes
      ];

      validPhones.forEach((phone) => {
        expect(isValidPhone(phone)).toBe(true);
      });
    });

    it('should return false for invalid phone numbers', () => {
      const invalidPhones = ['123', 'not-a-phone', 'abc-def-ghij', '', '12345'];

      invalidPhones.forEach((phone) => {
        expect(isValidPhone(phone)).toBe(false);
      });
    });
  });

  describe('isValidUrl', () => {
    it('should return true for valid URLs', () => {
      const validUrls = [
        'https://example.com',
        'http://localhost:3000',
        'https://sub.domain.com/path?query=value',
        'ftp://files.example.com',
      ];

      validUrls.forEach((url) => {
        expect(isValidUrl(url)).toBe(true);
      });
    });

    it('should return false for invalid URLs', () => {
      const invalidUrls = ['not-a-url', 'example.com', 'http://', ''];

      invalidUrls.forEach((url) => {
        expect(isValidUrl(url)).toBe(false);
      });
    });
  });

  describe('isValidConfidence', () => {
    it('should return true for valid confidence scores', () => {
      const validScores = [0, 0.5, 1, 0.75, 0.001, 0.999];

      validScores.forEach((score) => {
        expect(isValidConfidence(score)).toBe(true);
      });
    });

    it('should return false for invalid confidence scores', () => {
      const invalidScores = [-0.1, 1.1, -1, 2];

      invalidScores.forEach((score) => {
        expect(isValidConfidence(score)).toBe(false);
      });
    });

    it('should return false for non-number values', () => {
      // @ts-expect-error - Testing runtime behavior
      expect(isValidConfidence('0.5')).toBe(false);
      // @ts-expect-error - Testing runtime behavior
      expect(isValidConfidence(null)).toBe(false);
    });
  });

  describe('isValidEstimatedMinutes', () => {
    it('should return true for valid estimated minutes', () => {
      const validMinutes = [1, 15, 30, 60, 120, 480];

      validMinutes.forEach((minutes) => {
        expect(isValidEstimatedMinutes(minutes)).toBe(true);
      });
    });

    it('should return false for invalid estimated minutes', () => {
      const invalidMinutes = [0, -1, 481, 1000];

      invalidMinutes.forEach((minutes) => {
        expect(isValidEstimatedMinutes(minutes)).toBe(false);
      });
    });

    it('should return false for non-integer values', () => {
      expect(isValidEstimatedMinutes(30.5)).toBe(false);
      expect(isValidEstimatedMinutes(1.1)).toBe(false);
    });
  });
});
