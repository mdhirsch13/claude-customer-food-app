/** Order endpoints (SPEC §6). Business rules live in services/orderService.ts. */
import {
  CLIENT_ID_HEADER,
  IDEMPOTENCY_KEY_HEADER,
  PlaceOrderRequest,
  type OrderResponse,
  type OrdersResponse,
} from '@food/shared';
import { Hono, type Context } from 'hono';
import { z } from 'zod';
import { ApiError, parseOrThrow } from '../http/errors';
import { cancelAtStepFor, failOrderIfAsked, type ForRequest } from '../http/demo';

/** A required UUID header, or a 422 that names it. */
function uuidHeader(c: Context, name: string): string {
  const value = c.req.header(name);
  if (!z.uuid().safeParse(value).success) {
    throw new ApiError(422, 'VALIDATION', `The ${name} header must be a UUID.`);
  }
  return value!;
}

export function orderRoutes(scope: ForRequest) {
  return new Hono()
    .get('/orders', (c) => {
      const body: OrdersResponse = {
        orders: scope(c).services.orders.list(uuidHeader(c, CLIENT_ID_HEADER)),
      };
      return c.json(body);
    })
    .get('/orders/:id', (c) => {
      // Another browser's order is a 404 too, so ids can't be probed.
      const body: OrderResponse = {
        order: scope(c).services.orders.get(uuidHeader(c, CLIENT_ID_HEADER), c.req.param('id')),
      };
      return c.json(body);
    })
    .post('/orders', async (c) => {
      const clientId = uuidHeader(c, CLIENT_ID_HEADER);
      const key = uuidHeader(c, IDEMPOTENCY_KEY_HEADER);
      const json: unknown = await c.req.json().catch(() => {
        throw new ApiError(422, 'VALIDATION', 'The request body must be JSON.');
      });
      const request = parseOrThrow(PlaceOrderRequest, json);
      const { services, scenario } = scope(c, request.items[0]);
      // A retry of an order that exists still gets it back: "Nothing was charged" would be untrue.
      if (!services.orders.wasPlaced(clientId, key)) failOrderIfAsked(scenario);
      const { order, created } = services.orders.place(
        clientId,
        key,
        request,
        cancelAtStepFor(scenario),
      );
      const body: OrderResponse = { order };
      // 200, not 201, when the key was already used: this is the order placed before.
      return c.json(body, created ? 201 : 200);
    });
}
