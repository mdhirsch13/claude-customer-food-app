import type { ApiErrorBody, ErrorCode } from '@food/shared';
import type { Context } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import type { z } from 'zod';

/** Throw from a route or service; the app's error handler turns it into ApiErrorBody. */
export class ApiError extends Error {
  constructor(
    readonly status: ContentfulStatusCode,
    readonly code: ErrorCode,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
  }
}

export const notFound = (what: string) => new ApiError(404, 'NOT_FOUND', `${what} not found.`);

/** Parses input with a zod schema, or throws a 422 listing what was wrong. */
export function parseOrThrow<T extends z.ZodType>(schema: T, input: unknown): z.infer<T> {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new ApiError(422, 'VALIDATION', 'Some of the request values are invalid.', {
      issues: result.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    });
  }
  return result.data;
}

export function errorResponse(c: Context, error: unknown) {
  if (error instanceof ApiError) {
    const body: ApiErrorBody = {
      error: { code: error.code, message: error.message, details: error.details },
    };
    return c.json(body, error.status);
  }
  console.error(error);
  const body: ApiErrorBody = {
    error: { code: 'INTERNAL', message: 'Something went wrong on our side. Please try again.' },
  };
  return c.json(body, 500);
}
