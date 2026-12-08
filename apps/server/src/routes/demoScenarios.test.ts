import {
  ApiErrorBody,
  DishResponse,
  OrderResponse,
  QuoteResponse,
  RestaurantResponse,
  RestaurantsResponse,
  type QuoteItem,
  type ServerScenario,
} from '@food/shared';
import { randomUUID } from 'node:crypto';
import { beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app';
import { openDatabase } from '../db/connection';
import { seedDatabase } from '../seed/seed';

let db: ReturnType<typeof openDatabase>;
let app: ReturnType<typeof createApp>;
let pizza: QuoteItem;
let lemonade: QuoteItem;

beforeAll(async () => {
  db = openDatabase(':memory:');
  seedDatabase(db);
  app = createApp(db, { demoMode: true });
  const { dish } = DishResponse.parse(
    await (await app.request('/api/dishes/pansi-restaurant--margherita-pizza')).json(),
  );
  const options = dish.optionGroups.flatMap((g) => g.options);
  pizza = {
    dishId: dish.id,
    sizeId: dish.sizes.find((s) => s.label === '16″')!.id,
    optionIds: ['Classic', 'Olives'].map((name) => options.find((o) => o.name === name)!.id),
    quantity: 1,
  };
  lemonade = {
    dishId: 'pansi-restaurant--fresh-lemonade',
    sizeId: null,
    optionIds: [],
    quantity: 1,
  };
});

const demo = (scenario: ServerScenario | null) =>
  scenario ? { 'X-Demo-Scenario': scenario } : ({} as Record<string, string>);

const get = (path: string, scenario: ServerScenario | null) =>
  app.request(path, { headers: demo(scenario) });

const post = (path: string, body: unknown, headers: Record<string, string>) =>
  app.request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });

const cart = (items: QuoteItem[], fulfillment: 'delivery' | 'pickup' = 'delivery') => ({
  restaurantId: 'pansi-restaurant',
  fulfillment,
  items,
});

async function quote(items: QuoteItem[], scenario: ServerScenario | null) {
  return QuoteResponse.parse(
    await (await post('/api/cart/quote', cart(items), demo(scenario))).json(),
  );
}

function order(body: unknown, scenario: ServerScenario | null) {
  return post('/api/orders', body, {
    ...demo(scenario),
    'X-Client-Id': randomUUID(),
    'Idempotency-Key': randomUUID(),
  });
}

const orderCount = () => db.prepare('SELECT COUNT(*) FROM orders').pluck().get() as number;

describe('Demo Mode scenarios', () => {
  it('changes nothing when Demo Mode is off', async () => {
    const plain = createApp(db);
    const res = await plain.request('/api/categories', { headers: demo('catalog_error') });
    expect(res.status).toBe(200);
  });

  it('ignores a scenario it does not know', async () => {
    const res = await app.request('/api/categories', { headers: { 'X-Demo-Scenario': 'nope' } });
    expect(res.status).toBe(200);
  });

  it('catalog_error: browsing fails, while the cart still works', async () => {
    const res = await get('/api/categories', 'catalog_error');
    expect(res.status).toBe(500);
    expect(ApiErrorBody.parse(await res.json()).error.code).toBe('SIMULATED_FAILURE');
    expect((await get('/api/restaurants/pansi-restaurant', 'catalog_error')).status).toBe(500);
    expect((await get('/api/typeahead?q=b', 'catalog_error')).status).toBe(500);
    expect((await quote([lemonade], 'catalog_error')).canPlaceOrder).toBe(true);
  });

  it('all_closed: no restaurant is open anywhere', async () => {
    const open = RestaurantsResponse.parse(
      await (await get('/api/restaurants?open=true', 'all_closed')).json(),
    );
    expect(open.restaurants).toEqual([]);
    const { restaurant } = RestaurantResponse.parse(
      await (await get('/api/restaurants/pansi-restaurant', 'all_closed')).json(),
    );
    expect(restaurant).toMatchObject({ isOpen: false, opensAt: '5:00 PM' });
    expect((await quote([lemonade], 'all_closed')).problems[0]!.code).toBe('RESTAURANT_CLOSED');
  });

  it("restaurant_closed: the cart's restaurant closes, but browsing doesn't change", async () => {
    const { restaurant } = RestaurantResponse.parse(
      await (await get('/api/restaurants/pansi-restaurant', 'restaurant_closed')).json(),
    );
    expect(restaurant.isOpen).toBe(true);
    const body = await quote([lemonade], 'restaurant_closed');
    expect(body.problems).toEqual([
      {
        code: 'RESTAURANT_CLOSED',
        message: 'Pansi Restaurant is closed. It opens again at 5:00 PM.',
        lineIndex: null,
      },
    ]);
  });

  it("item_sold_out: the cart's first line is sold out", async () => {
    const body = await quote([lemonade, pizza], 'item_sold_out');
    expect(body.lines.map((l) => l.problem)).toEqual(['SOLD_OUT', null]);
  });

  it('price_changed: every price in the cart goes up 10%, and an order at the old total is refused', async () => {
    const before = await quote([pizza], null);
    const after = await quote([pizza], 'price_changed');
    // 16″ $22.99 → $25.29, olives $1.50 → $1.65
    expect(before.lines[0]!.unitPriceCents).toBe(2449);
    expect(after.lines[0]!.unitPriceCents).toBe(2694);
    const res = await order(
      { ...cart([pizza]), addressLabel: 'Home', expectedTotalCents: before.totalCents },
      'price_changed',
    );
    expect(res.status).toBe(409);
    expect(ApiErrorBody.parse(await res.json()).error).toMatchObject({
      code: 'PRICE_CHANGED',
      details: { totalCents: after.totalCents },
    });
    const placed = await order(
      { ...cart([pizza]), addressLabel: 'Home', expectedTotalCents: after.totalCents },
      'price_changed',
    );
    expect(placed.status).toBe(201);
  });

  it('option_unavailable: the first option in the cart, or else the first size, is unavailable', async () => {
    const withOption = await quote([pizza], 'option_unavailable');
    expect(withOption.lines[0]!.problem).toBe('OPTION_UNAVAILABLE');
    expect(withOption.problems[0]!.message).toBe(
      'Crust: Classic is no longer available for Margherita. Remove it and add it again.',
    );
    const sizeOnly = await quote([{ ...pizza, optionIds: [] }], 'option_unavailable');
    expect(sizeOnly.lines[0]!.problem).toBe('SIZE_UNAVAILABLE');

    // A first line with no choices is skipped, so the scenario still shows.
    const afterPlain = await quote([lemonade, pizza], 'option_unavailable');
    expect(afterPlain.lines.map((l) => l.problem)).toEqual([null, 'OPTION_UNAVAILABLE']);
    expect(afterPlain.problems[0]!.lineIndex).toBe(1);
  });

  it('delivery_unavailable: the restaurant offers pickup only', async () => {
    const body = await quote([lemonade], 'delivery_unavailable');
    expect(body.restaurant).toMatchObject({ offersDelivery: false, offersPickup: true });
    expect(body.problems[0]!.code).toBe('FULFILLMENT_UNAVAILABLE');
  });

  it('server_error: placing an order fails with 503 and stores nothing', async () => {
    const { totalCents } = await quote([lemonade], 'server_error');
    const before = orderCount();
    const res = await order(
      { ...cart([lemonade]), addressLabel: 'Home', expectedTotalCents: totalCents },
      'server_error',
    );
    expect(res.status).toBe(503);
    expect(ApiErrorBody.parse(await res.json()).error).toMatchObject({
      code: 'SIMULATED_FAILURE',
      message: "We couldn't place your order. Nothing was charged.",
    });
    expect(orderCount()).toBe(before);
  });

  it('server_error: a retry of an order that was placed still returns it', async () => {
    const { totalCents } = await quote([lemonade], null);
    const body = { ...cart([lemonade]), addressLabel: 'Home', expectedTotalCents: totalCents };
    const headers = { 'X-Client-Id': randomUUID(), 'Idempotency-Key': randomUUID() };
    const first = await post('/api/orders', body, headers);
    expect(first.status).toBe(201);
    const retry = await post('/api/orders', body, { ...headers, ...demo('server_error') });
    expect(retry.status).toBe(200);
    expect(OrderResponse.parse(await retry.json()).order.id).toBe(
      OrderResponse.parse(await first.json()).order.id,
    );
  });

  it('restaurant_cancels: the order is cancelled when it would start preparing', async () => {
    let now = new Date('2026-12-08T12:00:00Z');
    const clock = createApp(db, { demoMode: true, now: () => now });
    const { totalCents } = await quote([lemonade], null);
    const headers = { 'X-Client-Id': randomUUID(), 'Idempotency-Key': randomUUID() };
    const placed = await clock.request('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers, ...demo('restaurant_cancels') },
      body: JSON.stringify({
        ...cart([lemonade]),
        addressLabel: 'Home',
        expectedTotalCents: totalCents,
      }),
    });
    expect(placed.status).toBe(201);
    const { order } = OrderResponse.parse(await placed.json());
    expect(order.status).toBe('confirmed');

    // Reading it later, with no scenario header, still shows the cancellation.
    now = new Date(now.getTime() + 31_000);
    const later = OrderResponse.parse(
      await (
        await clock.request(`/api/orders/${order.id}`, {
          headers: { 'X-Client-Id': headers['X-Client-Id'] },
        })
      ).json(),
    ).order;
    expect(later).toMatchObject({ status: 'cancelled', isActive: false });
    expect(later.timeline.map((s) => s.status)).toEqual(['confirmed', 'cancelled']);
  });

  it('delays responses by an allowed latency, and ignores any other', async () => {
    const start = Date.now();
    await app.request('/api/health', { headers: { 'X-Demo-Latency': '1500' } });
    expect(Date.now() - start).toBeGreaterThanOrEqual(1400);
    const quick = Date.now();
    await app.request('/api/health', { headers: { 'X-Demo-Latency': '60000' } });
    expect(Date.now() - quick).toBeLessThan(500);
  });
});
