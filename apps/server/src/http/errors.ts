import type { ApiErrorBody, ErrorCode } from '@food/shared';
import type { Context } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import type { z } from 'zod';
import { ServiceError } from '../services/errors';

/**
 * Throw from a route for an error that is about HTTP itself (a bad header or
 * body, an unknown endpoint, a Demo Mode failure); the app's error handler
 * turns it into ApiErrorBody. Services throw ServiceError instead.
 */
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

/** The status each service error is sent with. */
const STATUS: Record<ErrorCode, ContentfulStatusCode> = {
  VALIDATION: 422,
  MIXED_RESTAURANTS: 422,
  IDEMPOTENCY_KEY_REUSED: 422,
  NOT_FOUND: 404,
  ITEM_SOLD_OUT: 409,
  RESTAURANT_CLOSED: 409,
  PRICE_CHANGED: 409,
  OPTION_UNAVAILABLE: 409,
  FULFILLMENT_UNAVAILABLE: 409,
  // Only Demo Mode fails on purpose, and it throws ApiError with its own status (500 or 503).
  SIMULATED_FAILURE: 503,
  INTERNAL: 500,
};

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
  if (error instanceof ServiceError) {
    const body: ApiErrorBody = {
      error: { code: error.code, message: error.message, details: error.details },
    };
    return c.json(body, STATUS[error.code]);
  }
  console.error(error);
  const body: ApiErrorBody = {
    error: { code: 'INTERNAL', message: 'Something went wrong on our side. Please try again.' },
  };
  return c.json(body, 500);
}
