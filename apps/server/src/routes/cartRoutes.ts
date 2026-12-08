/** Cart endpoints (SPEC §6). Pricing rules live in services/cartService.ts. */
import { QuoteRequest, type QuoteResponse } from '@food/shared';
import { Hono } from 'hono';
import { ApiError, parseOrThrow } from '../http/errors';
import type { ForRequest } from '../http/demo';

export function cartRoutes(scope: ForRequest) {
  return new Hono().post('/cart/quote', async (c) => {
    const json: unknown = await c.req.json().catch(() => {
      throw new ApiError(422, 'VALIDATION', 'The request body must be JSON.');
    });
    const request = parseOrThrow(QuoteRequest, json);
    const body: QuoteResponse = scope(c, request.items[0]).services.cart.quote(request);
    return c.json(body);
  });
}
