import {
  ApiErrorBody,
  DishResponse,
  OrderResponse,
  OrdersResponse,
  QuoteResponse,
  type PlaceOrderRequest,
  type QuoteItem,
} from '@food/shared';
import { randomUUID } from 'node:crypto';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../app';
import { openDatabase } from '../db/connection';
import { seedDatabase } from '../seed/seed';
import { STEP_MS } from '../services/orderTimeline';

let db: ReturnType<typeof openDatabase>;
let app: ReturnType<typeof createApp>;
let clock: Date;
let pizza: QuoteItem;

const clientId = randomUUID();

beforeAll(async () => {
  db = openDatabase(':memory:');
  seedDatabase(db);
  app = createApp(db, { now: () => clock });
  const res = await app.request('/api/dishes/pansi-restaurant--margherita-pizza');
  const { dish } = DishResponse.parse(await res.json());
  const large = dish.sizes.find((s) => s.label === '16″')!;
  const options = dish.optionGroups.flatMap((g) => g.options);
  const ids = ['Classic', 'Olives'].map((name) => options.find((o) => o.name === name)!.id);
  pizza = { dishId: dish.id, sizeId: large.id, optionIds: ids, quantity: 2 };
});

beforeEach(() => {
  clock = new Date('2026-12-08T12:00:00.000Z');
});

function post(path: string, body: unknown, headers: Record<string, string>) {
  return app.request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
}

/** What the checkout sends: the request plus the total from a fresh quote. */
async function checkout(overrides: Partial<PlaceOrderRequest> = {}) {
  const request = {
    restaurantId: 'pansi-restaurant',
    fulfillment: 'delivery' as const,
    items: [pizza],
    addressLabel: 'Home',
    ...overrides,
  };
  const quote = QuoteResponse.parse(await (await post('/api/cart/quote', request, {})).json());
  return { ...request, expectedTotalCents: quote.totalCents };
}

function placeOrder(
  body: unknown,
  { key = randomUUID(), client = clientId }: { key?: string; client?: string } = {},
) {
  return post('/api/orders', body, { 'X-Client-Id': client, 'Idempotency-Key': key });
}

async function errorOf(res: Response, status: number) {
  expect(res.status).toBe(status);
  return ApiErrorBody.parse(await res.json()).error;
}

const orderCount = () => db.prepare('SELECT COUNT(*) FROM orders').pluck().get() as number;

describe('POST /api/orders', () => {
  it('places the order at the server price, with snapshots of each item', async () => {
    const res = await placeOrder(await checkout());
    expect(res.status).toBe(201);
    const { order } = OrderResponse.parse(await res.json());
    // 16″ $22.99 + olives $1.50 = $24.49 each, two of them, plus $2.99 delivery
    expect(order).toMatchObject({
      restaurant: { id: 'pansi-restaurant', name: 'Pansi Restaurant' },
      fulfillment: 'delivery',
      addressLabel: 'Home',
      items: [
        {
          dishId: pizza.dishId,
          sizeId: pizza.sizeId,
          optionIds: pizza.optionIds,
          name: 'Margherita',
          sizeLabel: '16″',
          optionNames: ['Crust: Classic', 'Olives'],
          unitPriceCents: 2449,
          quantity: 2,
        },
      ],
      subtotalCents: 4898,
      deliveryFeeCents: 299,
      totalCents: 5197,
      placedAt: clock.toISOString(),
      status: 'confirmed',
      isActive: true,
    });
    expect(order.shortCode).toBe(`#${order.id.slice(0, 4).toUpperCase()}`);
  });

  it('returns the first order, not a new one, when the same key is sent again', async () => {
    const body = await checkout();
    const key = randomUUID();
    const first = OrderResponse.parse(await (await placeOrder(body, { key })).json());
    const before = orderCount();
    const again = await placeOrder(body, { key });
    expect(again.status).toBe(200);
    expect(OrderResponse.parse(await again.json()).order.id).toBe(first.order.id);
    expect(orderCount()).toBe(before);
    // The key belongs to one browser: another browser's key is its own.
    const other = await placeOrder(body, { key, client: randomUUID() });
    expect(other.status).toBe(201);
  });

  it('refuses a key that was used for a different order, and places nothing', async () => {
    const body = await checkout();
    const key = randomUUID();
    expect((await placeOrder(body, { key })).status).toBe(201);
    const before = orderCount();
    const changed = await checkout({ items: [{ ...pizza, quantity: 3 }] });
    const error = await errorOf(await placeOrder(changed, { key }), 422);
    expect(error.code).toBe('IDEMPOTENCY_KEY_REUSED');
    expect(orderCount()).toBe(before);
  });

  it('places one order when a double tap sends the same key twice at once', async () => {
    const body = await checkout();
    const key = randomUUID();
    const before = orderCount();
    const responses = await Promise.all([placeOrder(body, { key }), placeOrder(body, { key })]);
    expect(responses.map((r) => r.status).sort()).toEqual([200, 201]);
    const [a, b] = await Promise.all(
      responses.map(async (r) => OrderResponse.parse(await r.json()).order.id),
    );
    expect(a).toBe(b);
    expect(orderCount()).toBe(before + 1);
  });

  it('charges no fee and keeps no address for pickup', async () => {
    const res = await placeOrder(await checkout({ fulfillment: 'pickup' }));
    const { order } = OrderResponse.parse(await res.json());
    expect(order).toMatchObject({ addressLabel: null, deliveryFeeCents: 0, totalCents: 4898 });
    expect(order.timeline.map((s) => s.status)).toContain('ready_for_pickup');
  });

  it('refuses a total the customer did not see, and says what it is now', async () => {
    const body = await checkout();
    const before = orderCount();
    const error = await errorOf(
      await placeOrder({ ...body, expectedTotalCents: body.expectedTotalCents - 100 }),
      409,
    );
    expect(error).toMatchObject({ code: 'PRICE_CHANGED', details: { totalCents: 5197 } });
    expect(orderCount()).toBe(before);
  });

  it('refuses what the quote would flag, with the same problems', async () => {
    const soldOut = await errorOf(
      await placeOrder({
        restaurantId: 'rose-garden',
        fulfillment: 'pickup',
        items: [{ dishId: 'rose-garden--veggie-burger', sizeId: null, optionIds: [], quantity: 1 }],
        addressLabel: null,
        expectedTotalCents: 0,
      }),
      409,
    );
    expect(soldOut.code).toBe('ITEM_SOLD_OUT');
    expect(soldOut.details).toMatchObject({ problems: [{ code: 'ITEM_SOLD_OUT', lineIndex: 0 }] });

    const closed = await errorOf(
      await placeOrder({
        restaurantId: 'green-fork',
        fulfillment: 'delivery',
        items: [{ dishId: 'green-fork--greek-salad', sizeId: null, optionIds: [], quantity: 1 }],
        addressLabel: 'Home',
        expectedTotalCents: 0,
      }),
      409,
    );
    expect(closed).toMatchObject({
      code: 'RESTAURANT_CLOSED',
      message: 'Green Fork is closed. It opens again at 5:00 PM.',
    });
  });

  it('lets the same key be used again after a refused attempt', async () => {
    const body = await checkout();
    const key = randomUUID();
    await errorOf(await placeOrder({ ...body, expectedTotalCents: 1 }, { key }), 409);
    expect((await placeOrder(body, { key })).status).toBe(201);
  });

  it('refuses items from two restaurants', async () => {
    const body = await checkout();
    const wings = {
      dishId: 'rose-garden--buffalo-wings',
      sizeId: null,
      optionIds: [],
      quantity: 1,
    };
    const error = await errorOf(await placeOrder({ ...body, items: [pizza, wings] }), 422);
    expect(error.code).toBe('MIXED_RESTAURANTS');
    const unknown = await placeOrder({ ...body, restaurantId: 'no-such-restaurant' });
    expect((await errorOf(unknown, 404)).code).toBe('NOT_FOUND');
  });

  it('needs an address for delivery, a client id and an idempotency key', async () => {
    const body = await checkout();
    expect((await errorOf(await placeOrder({ ...body, addressLabel: null }), 422)).message).toBe(
      'Choose a delivery address.',
    );
    expect((await errorOf(await placeOrder({ ...body, addressLabel: '   ' }), 422)).code).toBe(
      'VALIDATION',
    );
    const noKey = await post('/api/orders', body, { 'X-Client-Id': clientId });
    expect((await errorOf(noKey, 422)).message).toMatch(/Idempotency-Key/);
    const badClient = await placeOrder(body, { client: 'me' });
    expect((await errorOf(badClient, 422)).message).toMatch(/X-Client-Id/);
    expect((await errorOf(await placeOrder({ ...body, items: [] }), 422)).code).toBe('VALIDATION');
  });
});

const get = (path: string, client = clientId) =>
  app.request(path, { headers: { 'X-Client-Id': client } });

describe('GET /api/orders/:id', () => {
  it('shows the status moving along as time passes', async () => {
    const placed = OrderResponse.parse(await (await placeOrder(await checkout())).json()).order;
    const read = async () =>
      OrderResponse.parse(await (await get(`/api/orders/${placed.id}`)).json()).order;

    expect((await read()).status).toBe('confirmed');
    clock = new Date(clock.getTime() + 2 * STEP_MS);
    expect((await read()).status).toBe('on_the_way');
    clock = new Date(clock.getTime() + STEP_MS);
    const delivered = await read();
    expect(delivered).toMatchObject({ status: 'delivered', isActive: false });
    expect(delivered.items).toEqual(placed.items);
  });

  it("is a 404 for an unknown id and for another browser's order", async () => {
    const { order } = OrderResponse.parse(await (await placeOrder(await checkout())).json());
    expect((await errorOf(await get(`/api/orders/${randomUUID()}`), 404)).code).toBe('NOT_FOUND');
    expect((await errorOf(await get(`/api/orders/${order.id}`, randomUUID()), 404)).code).toBe(
      'NOT_FOUND',
    );
  });
});

describe('GET /api/orders', () => {
  it("lists only this browser's orders, newest first", async () => {
    const client = randomUUID();
    const first = await placeOrder(await checkout(), { client });
    clock = new Date(clock.getTime() + 60_000);
    const second = await placeOrder(await checkout({ fulfillment: 'pickup' }), { client });
    const ids = [second, first].map(async (r) => OrderResponse.parse(await r.json()).order.id);

    const { orders } = OrdersResponse.parse(await (await get('/api/orders', client)).json());
    expect(orders.map((o) => o.id)).toEqual(await Promise.all(ids));
    expect(orders[0]).toMatchObject({ fulfillment: 'pickup', status: 'confirmed' });
    expect(orders[1]).toMatchObject({ fulfillment: 'delivery', status: 'on_the_way' });

    const empty = OrdersResponse.parse(await (await get('/api/orders', randomUUID())).json());
    expect(empty.orders).toEqual([]);
  });

  it('keeps a fixed order for orders placed in the same millisecond', async () => {
    const client = randomUUID();
    const placed: string[] = [];
    for (let i = 0; i < 3; i++) {
      const res = await placeOrder(await checkout(), { client });
      placed.push(OrderResponse.parse(await res.json()).order.id);
    }
    const { orders } = OrdersResponse.parse(await (await get('/api/orders', client)).json());
    expect(orders.map((o) => o.id)).toEqual(placed.reverse());
  });

  it('needs a client id', async () => {
    const res = await app.request('/api/orders');
    expect((await errorOf(res, 422)).message).toMatch(/X-Client-Id/);
  });
});
