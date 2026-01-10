/**
 * Helper utilities for API client
 */

import type { ApiError } from './api.types';
import type { PostgrestError } from '@supabase/supabase-js';

/**
 * Convert a Supabase PostgrestError to an ApiError
 */
export function toApiError(error: PostgrestError): ApiError {
  const result: ApiError = {
    code: error.code,
    message: error.message,
  };

  if (error.details) {
    result.details = { details: error.details };
  }

  return result;
}
