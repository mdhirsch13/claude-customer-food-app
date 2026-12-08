/** Cart endpoints (SPEC §6). Pricing rules live in services/cartService.ts. */
import { QuoteRequest, type QuoteResponse } from '@food/shared';
import { Hono } from 'hono';
import { ApiError, parseOrThrow } from '../http/errors';
import type { CartService } from '../services/cartService';

export function cartRoutes(cart: CartService) {
  return new Hono().post('/cart/quote', async (c) => {
    const json: unknown = await c.req.json().catch(() => {
      throw new ApiError(422, 'VALIDATION', 'The request body must be JSON.');
    });
    const body: QuoteResponse = cart.quote(parseOrThrow(QuoteRequest, json));
    return c.json(body);
  });
}
