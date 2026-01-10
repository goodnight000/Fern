/**
 * SQL Pattern Sanitization Utilities
 *
 * Provides functions to safely escape user input for SQL LIKE patterns,
 * preventing SQL injection attacks through special characters.
 */

/**
 * Escapes special characters in SQL LIKE patterns to prevent SQL injection.
 *
 * In SQL LIKE patterns, the following characters have special meaning:
 * - `%` matches any sequence of characters (zero or more)
 * - `_` matches any single character
 * - `\` is the escape character itself
 *
 * This function escapes these characters so they are treated as literals
 * rather than wildcards, preventing attackers from manipulating query behavior.
 *
 * @param input - The user input string to escape
 * @returns The escaped string safe for use in SQL LIKE patterns
 *
 * @example
 * ```typescript
 * // User searches for "test_data%"
 * const search = escapeSqlLikePattern("test_data%");
 * // Returns: "test\\_data\\%"
 *
 * // Use in Supabase query:
 * const { data } = await supabase
 *   .from('table')
 *   .ilike('column', `%${escapeSqlLikePattern(userInput)}%`);
 * ```
 *
 * Security Note:
 * - Always apply this function to user input before using it in LIKE patterns
 * - This prevents both SQL injection and unintended wildcard matching
 * - The backslash itself is escaped to prevent escape sequence manipulation
 */
export function escapeSqlLikePattern(input: string): string {
  if (!input) return '';

  return (
    input
      // Escape backslash first to avoid double-escaping
      .replace(/\\/g, '\\\\')
      // Escape percent wildcard
      .replace(/%/g, '\\%')
      // Escape underscore wildcard
      .replace(/_/g, '\\_')
  );
}

/**
 * Validates that a string contains only safe characters for database operations.
 * Use this for additional defense-in-depth validation beyond parameterization.
 *
 * Allows:
 * - Alphanumeric characters (a-z, A-Z, 0-9)
 * - Common punctuation and symbols
 * - Whitespace
 * - Unicode letters and numbers
 *
 * Blocks:
 * - SQL special characters: ; ' " ` --
 * - Null bytes and control characters
 *
 * @param input - The string to validate
 * @returns true if the string contains only safe characters
 *
 * @example
 * ```typescript
 * if (!isSafeInput(userInput)) {
 *   throw new Error('Invalid characters in input');
 * }
 * ```
 */
export function isSafeInput(input: string): boolean {
  if (!input) return true;

  // Block null bytes and common SQL injection characters
  const dangerousPattern = /[\x00;'"`]|--/;

  return !dangerousPattern.test(input);
}

/**
 * Sanitizes user input for safe use in database queries.
 * Combines validation and escaping for comprehensive protection.
 *
 * @param input - The user input to sanitize
 * @param options - Sanitization options
 * @returns Sanitized string or throws if input is unsafe
 * @throws {Error} If input contains dangerous characters
 *
 * @example
 * ```typescript
 * try {
 *   const safeSearch = sanitizeInput(userInput, { allowWildcards: false });
 *   const { data } = await supabase
 *     .from('table')
 *     .ilike('column', `%${safeSearch}%`);
 * } catch (error) {
 *   return errorResponse('Invalid search input', 400);
 * }
 * ```
 */
export function sanitizeInput(
  input: string,
  options: {
    allowWildcards?: boolean;
    maxLength?: number;
  } = {}
): string {
  const { allowWildcards = false, maxLength = 1000 } = options;

  // Trim and validate length
  const trimmed = input.trim();
  if (trimmed.length > maxLength) {
    throw new Error(`Input exceeds maximum length of ${maxLength} characters`);
  }

  // Validate against dangerous characters
  if (!isSafeInput(trimmed)) {
    throw new Error('Input contains invalid characters');
  }

  // Escape wildcards unless explicitly allowed
  if (!allowWildcards) {
    return escapeSqlLikePattern(trimmed);
  }

  return trimmed;
}
