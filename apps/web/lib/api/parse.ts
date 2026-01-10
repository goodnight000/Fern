import { ZodSchema, ZodIssue } from 'zod';
import { validationError, badRequest } from './response';
import { NextResponse } from 'next/server';

// Helper to format Zod issues
function formatZodIssues(issues: ZodIssue[]) {
  return issues.map((issue) => ({
    path: issue.path.join('.'),
    message: issue.message,
  }));
}

// Parse and validate JSON body
export async function parseBody<T>(
  request: Request,
  schema: ZodSchema<T>
): Promise<{ data: T } | { error: NextResponse }> {
  try {
    const body = await request.json();
    const result = schema.safeParse(body);

    if (!result.success) {
      return {
        error: validationError({
          issues: formatZodIssues(result.error.issues),
        }),
      };
    }

    return { data: result.data };
  } catch {
    return { error: badRequest('Invalid JSON body') };
  }
}

// Parse and validate query parameters
export function parseQuery<T>(
  request: Request,
  schema: ZodSchema<T>
): { data: T } | { error: NextResponse } {
  const url = new URL(request.url);
  const params = Object.fromEntries(url.searchParams.entries());

  const result = schema.safeParse(params);

  if (!result.success) {
    return {
      error: validationError({
        issues: formatZodIssues(result.error.issues),
      }),
    };
  }

  return { data: result.data };
}

// Parse UUID from route params
export function parseUUID(id: string): { id: string } | { error: NextResponse } {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuidRegex.test(id)) {
    return { error: badRequest('Invalid ID format') };
  }

  return { id };
}
