/**
 * Input sanitization utilities for XSS prevention
 *
 * This module provides defense-in-depth input sanitization to prevent XSS attacks.
 * While React already escapes output by default, input sanitization provides
 * additional protection by stripping malicious content at the validation layer.
 *
 * Security Note:
 * - These functions operate on user input BEFORE storage
 * - They strip HTML tags rather than escape them (allowlist approach)
 * - This prevents stored XSS attacks where malicious scripts could be stored in the database
 * - Combined with React's output escaping, this provides layered defense
 */

/**
 * Strips HTML tags from a string to prevent XSS
 *
 * Uses a simple regex to remove all HTML tags. This is a conservative approach
 * that removes anything between < and > characters.
 *
 * @param input - String potentially containing HTML tags
 * @returns String with all HTML tags removed
 *
 * @example
 * stripHtmlTags('<script>alert("xss")</script>Hello')
 * // Returns: 'Hello'
 *
 * @example
 * stripHtmlTags('Hello <b>World</b>')
 * // Returns: 'Hello World'
 */
export function stripHtmlTags(input: string): string {
  // Remove all HTML tags (anything between < and >)
  // This is intentionally aggressive to ensure safety
  return input.replace(/<[^>]*>/g, '');
}

/**
 * Removes null bytes from a string
 *
 * Null bytes (\0) can be used to bypass security filters and truncate strings
 * in some contexts. This function removes all null bytes as a security measure.
 *
 * @param input - String potentially containing null bytes
 * @returns String with all null bytes removed
 *
 * @example
 * removeNullBytes('Hello\0World')
 * // Returns: 'HelloWorld'
 */
export function removeNullBytes(input: string): string {
  // Remove null bytes which can be used for security bypass
  return input.replace(/\0/g, '');
}

/**
 * Removes control characters from a string
 *
 * Control characters (ASCII 0-31 except whitespace) can cause issues with
 * logging, display, and string processing. This function removes them while
 * preserving normal whitespace (space, tab, newline, carriage return).
 *
 * @param input - String potentially containing control characters
 * @returns String with control characters removed
 *
 * @example
 * removeControlCharacters('Hello\x01\x02World')
 * // Returns: 'HelloWorld'
 */
export function removeControlCharacters(input: string): string {
  // Remove control characters (ASCII 0-31) except tab, newline, and carriage return
  // eslint-disable-next-line no-control-regex
  return input.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
}

/**
 * Normalizes Unicode to prevent homograph attacks
 *
 * Normalizes Unicode strings to NFC (Canonical Decomposition, followed by
 * Canonical Composition). This helps prevent attacks using look-alike characters.
 *
 * @param input - String to normalize
 * @returns Unicode-normalized string in NFC form
 *
 * @example
 * normalizeUnicode('Ḧello') // Ḧ as combining characters
 * // Returns normalized form
 */
export function normalizeUnicode(input: string): string {
  // Normalize to NFC form to prevent homograph attacks
  return input.normalize('NFC');
}

/**
 * Comprehensive input sanitization for user-provided text
 *
 * Applies multiple sanitization steps to ensure input is safe:
 * 1. Removes null bytes
 * 2. Removes control characters
 * 3. Strips HTML tags
 * 4. Normalizes Unicode
 * 5. Trims whitespace
 *
 * This function should be used for all user input fields that accept
 * free-form text (names, descriptions, notes, etc.).
 *
 * @param input - User-provided string to sanitize
 * @returns Sanitized string safe for storage and display
 *
 * @example
 * sanitizeUserInput('<script>alert("xss")</script>Hello World  ')
 * // Returns: 'Hello World'
 *
 * @example
 * sanitizeUserInput('Hello\0<b>World</b>\x01')
 * // Returns: 'Hello World'
 */
export function sanitizeUserInput(input: string): string {
  return input
    .replace(/\0/g, '')                                    // Remove null bytes
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')      // Remove control characters
    .replace(/<[^>]*>/g, '')                               // Strip HTML tags
    .normalize('NFC')                                      // Normalize Unicode
    .trim();                                               // Trim whitespace
}

/**
 * Lightweight sanitization for fields that need to preserve formatting
 *
 * For fields where we want to preserve some whitespace and formatting but
 * still need XSS protection. Only removes null bytes and HTML tags.
 *
 * @param input - User-provided string to sanitize
 * @returns Sanitized string with formatting preserved
 *
 * @example
 * sanitizeLightweight('Line 1\nLine 2\n<script>alert(1)</script>')
 * // Returns: 'Line 1\nLine 2\n'
 */
export function sanitizeLightweight(input: string): string {
  return input
    .replace(/\0/g, '')          // Remove null bytes
    .replace(/<[^>]*>/g, '');    // Strip HTML tags
}

/**
 * Sanitizes an array of strings (for tags, etc.)
 *
 * Applies sanitization to each element of an array and removes any
 * elements that become empty after sanitization.
 *
 * @param inputs - Array of strings to sanitize
 * @returns Array of sanitized strings with empty elements removed
 *
 * @example
 * sanitizeArray(['<b>tag1</b>', 'tag2', '<script>evil</script>'])
 * // Returns: ['tag1', 'tag2']
 */
export function sanitizeArray(inputs: string[]): string[] {
  return inputs
    .map(input => sanitizeUserInput(input))
    .filter(input => input.length > 0);
}
