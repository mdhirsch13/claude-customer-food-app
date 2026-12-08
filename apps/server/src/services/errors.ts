/**
 * Errors the business rules raise. They name what went wrong with an
 * ErrorCode (SPEC §6) and know nothing about HTTP: http/errors.ts decides
 * which status each code is sent with.
 */
import type { ErrorCode } from '@food/shared';

export class ServiceError extends Error {
  constructor(
    readonly code: ErrorCode,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
  }
}

export const notFound = (what: string) => new ServiceError('NOT_FOUND', `${what} not found.`);
