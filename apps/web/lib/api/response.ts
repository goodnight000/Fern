import { NextResponse } from 'next/server';

// Standard error codes
export const ErrorCodes = {
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  RATE_LIMITED: 'RATE_LIMITED',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  BAD_REQUEST: 'BAD_REQUEST',
} as const;

export type ErrorCode = (typeof ErrorCodes)[keyof typeof ErrorCodes];

// Error response type
interface ApiError {
  code: ErrorCode;
  message: string;
  details?: Record<string, unknown>;
}

// Success response with data
export function successResponse<T>(data: T, status = 200): NextResponse {
  return NextResponse.json({ data }, { status });
}

// Success response with pagination
export function paginatedResponse<T>(
  data: T[],
  meta: { limit: number; offset: number; total?: number },
  status = 200
): NextResponse {
  return NextResponse.json({ data, meta }, { status });
}

// Error response
export function errorResponse(
  code: ErrorCode,
  message: string,
  status: number,
  details?: Record<string, unknown>
): NextResponse {
  const error: ApiError = { code, message };
  if (details) error.details = details;
  return NextResponse.json({ error }, { status });
}

// Common error responses
export function unauthorized(message = 'Authentication required'): NextResponse {
  return errorResponse(ErrorCodes.UNAUTHORIZED, message, 401);
}

export function forbidden(message = 'Access denied'): NextResponse {
  return errorResponse(ErrorCodes.FORBIDDEN, message, 403);
}

export function notFound(resource = 'Resource'): NextResponse {
  return errorResponse(ErrorCodes.NOT_FOUND, `${resource} not found`, 404);
}

export function validationError(details: Record<string, unknown>): NextResponse {
  return errorResponse(ErrorCodes.VALIDATION_ERROR, 'Validation failed', 400, details);
}

export function badRequest(message: string): NextResponse {
  return errorResponse(ErrorCodes.BAD_REQUEST, message, 400);
}

export function internalError(message = 'Internal server error'): NextResponse {
  return errorResponse(ErrorCodes.INTERNAL_ERROR, message, 500);
}
