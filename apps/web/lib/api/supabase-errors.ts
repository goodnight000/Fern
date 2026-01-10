import { PostgrestError } from '@supabase/supabase-js';
import { errorResponse, notFound, internalError, ErrorCodes } from './response';
import { NextResponse } from 'next/server';
import { secureLogger } from './secure-logger';

// Handle Supabase/PostgreSQL errors
export function handleSupabaseError(error: PostgrestError): NextResponse {
  // Log server-side with full error details (sanitized)
  // Never expose constraint names, table names, or internal database details to clients
  secureLogger.databaseError('Supabase error occurred', error);

  // Handle specific error codes
  switch (error.code) {
    case 'PGRST116':
      // No rows returned
      return notFound();

    case '23505':
      // Unique violation
      // Log constraint details server-side only
      secureLogger.info('Unique constraint violation', {
        code: error.code,
        details: error.details,
        hint: error.hint
      });
      return errorResponse(
        ErrorCodes.BAD_REQUEST,
        'A record with this value already exists',
        409
        // No details object - constraint information is sensitive
      );

    case '23503':
      // Foreign key violation
      // Log constraint details server-side only
      secureLogger.info('Foreign key constraint violation', {
        code: error.code,
        details: error.details,
        hint: error.hint
      });
      return errorResponse(
        ErrorCodes.BAD_REQUEST,
        'Referenced record does not exist',
        400
        // No details object - constraint information is sensitive
      );

    case '42501':
      // Insufficient privilege (RLS)
      // Log the specific privilege issue server-side
      secureLogger.warn('Row-level security policy violation', {
        code: error.code,
        details: error.details
      });
      return errorResponse(ErrorCodes.FORBIDDEN, 'Access denied', 403);

    case '23514':
      // Check constraint violation
      secureLogger.info('Check constraint violation', {
        code: error.code,
        details: error.details
      });
      return errorResponse(
        ErrorCodes.BAD_REQUEST,
        'Invalid data provided',
        400
      );

    case '22P02':
      // Invalid text representation (e.g., bad UUID format)
      secureLogger.info('Invalid data format', {
        code: error.code
      });
      return errorResponse(
        ErrorCodes.BAD_REQUEST,
        'Invalid data format',
        400
      );

    default:
      // Generic error - log full details server-side
      secureLogger.error('Unhandled database error', error);
      return internalError('Database error');
  }
}
