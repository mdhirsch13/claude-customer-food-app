import { z } from 'zod';

/** Every non-2xx response has this shape (SPEC §6). */
export const ErrorCode = z.enum([
  'VALIDATION',
  'NOT_FOUND',
  'ITEM_SOLD_OUT',
  'RESTAURANT_CLOSED',
  'PRICE_CHANGED',
  'OPTION_UNAVAILABLE',
  'MIXED_RESTAURANTS',
  'IDEMPOTENCY_KEY_REUSED',
  'FULFILLMENT_UNAVAILABLE',
  'SIMULATED_FAILURE',
  'INTERNAL',
]);
export type ErrorCode = z.infer<typeof ErrorCode>;

export const ApiErrorBody = z.object({
  error: z.object({
    code: ErrorCode,
    /** Safe to show to the customer. */
    message: z.string(),
    details: z.unknown().optional(),
  }),
});
export type ApiErrorBody = z.infer<typeof ApiErrorBody>;
