/** Order endpoints (SPEC §6). Business rules live in services/orderService.ts. */
import {
  CLIENT_ID_HEADER,
  IDEMPOTENCY_KEY_HEADER,
  PlaceOrderRequest,
  type OrderResponse,
} from '@food/shared';
import { Hono, type Context } from 'hono';
import { z } from 'zod';
import { ApiError, parseOrThrow } from '../http/errors';
import type { OrderService } from '../services/orderService';

/** A required UUID header, or a 422 that names it. */
function uuidHeader(c: Context, name: string): string {
  const value = c.req.header(name);
  if (!z.uuid().safeParse(value).success) {
    throw new ApiError(422, 'VALIDATION', `The ${name} header must be a UUID.`);
  }
  return value!;
}

export function orderRoutes(orders: OrderService) {
  return new Hono().post('/orders', async (c) => {
    const clientId = uuidHeader(c, CLIENT_ID_HEADER);
    const key = uuidHeader(c, IDEMPOTENCY_KEY_HEADER);
    const json: unknown = await c.req.json().catch(() => {
      throw new ApiError(422, 'VALIDATION', 'The request body must be JSON.');
    });
    const { order, created } = orders.place(clientId, key, parseOrThrow(PlaceOrderRequest, json));
    const body: OrderResponse = { order };
    // 200, not 201, when the key was already used: this is the order placed before.
    return c.json(body, created ? 201 : 200);
  });
}
