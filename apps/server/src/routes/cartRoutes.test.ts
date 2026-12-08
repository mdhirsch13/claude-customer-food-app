import {
  ApiErrorBody,
  DishResponse,
  QuoteResponse,
  type DishDetail,
  type QuoteItem,
  type QuoteRequest,
} from '@food/shared';
import { beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app';
import { MAX_BODY_BYTES } from '../http/hardening';
import { openDatabase } from '../db/connection';
import { seedDatabase } from '../seed/seed';

let db: ReturnType<typeof openDatabase>;
let app: ReturnType<typeof createApp>;
let margherita: DishDetail;

beforeAll(async () => {
  db = openDatabase(':memory:');
  seedDatabase(db);
  app = createApp(db);
  const res = await app.request('/api/dishes/pansi-restaurant--margherita-pizza');
  margherita = DishResponse.parse(await res.json()).dish;
});

async function quote(body: unknown, status = 200) {
  const res = await app.request('/api/cart/quote', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  expect(res.status).toBe(status);
  return res.json() as Promise<unknown>;
}

const size = (label: string) => margherita.sizes.find((s) => s.label === label)!.id;
const option = (name: string) =>
  margherita.optionGroups.flatMap((g) => g.options).find((o) => o.name === name)!.id;

/** A line for the dish with its default size and options, as quick add sends it. */
async function withDefaults(dishId: string): Promise<QuoteItem> {
  const res = await app.request(`/api/dishes/${dishId}`);
  const { dish } = DishResponse.parse(await res.json());
  const optionIds = dish.optionGroups.flatMap((g) =>
    g.options.filter((o) => o.isDefault && o.isAvailable).map((o) => o.id),
  );
  return { dishId, sizeId: dish.defaultSizeId, optionIds, quantity: 1 };
}

function pansi(items: QuoteItem[], fulfillment: QuoteRequest['fulfillment'] = 'delivery') {
  return { restaurantId: 'pansi-restaurant', fulfillment, items };
}

function pizza(overrides: Partial<QuoteItem> = {}): QuoteItem {
  return {
    dishId: margherita.id,
    sizeId: size('16″'),
    optionIds: [option('Classic'), option('Olives'), option('Extra mozzarella')],
    quantity: 2,
    ...overrides,
  };
}

describe('POST /api/cart/quote', () => {
  it('prices each line from the catalog and adds the delivery fee', async () => {
    const body = QuoteResponse.parse(await quote(pansi([pizza()])));
    // 16″ $22.99 + olives $1.50 + extra mozzarella $2.00 = $26.49 each
    expect(body.lines[0]).toMatchObject({
      name: 'Margherita',
      sizeLabel: '16″',
      optionNames: ['Crust: Classic', 'Olives', 'Extra mozzarella'],
      unitPriceCents: 2649,
      lineTotalCents: 5298,
      problem: null,
    });
    expect(body).toMatchObject({
      subtotalCents: 5298,
      deliveryFeeCents: 299,
      totalCents: 5597,
      canPlaceOrder: true,
      problems: [],
    });
  });

  it('charges no delivery fee for pickup', async () => {
    const body = QuoteResponse.parse(await quote(pansi([pizza()], 'pickup')));
    expect(body).toMatchObject({ deliveryFeeCents: 0, totalCents: 5298, canPlaceOrder: true });
  });

  it('flags a line it cannot order, leaves it out of the total and blocks the order', async () => {
    const body = QuoteResponse.parse(
      await quote(
        pansi([
          pizza({ quantity: 1 }),
          pizza({ dishId: 'rose-garden--buffalo-wings' }), // another restaurant's dish
          pizza({ sizeId: 999_999 }),
          pizza({ optionIds: [option('Olives')] }), // the required crust is missing
          pizza({ optionIds: [option('Classic'), option('Thin & crispy')] }), // two crusts
        ]),
      ),
    );
    expect(body.lines.map((l) => l.problem)).toEqual([
      null,
      'NOT_FOUND',
      'SIZE_UNAVAILABLE',
      'OPTION_UNAVAILABLE',
      'OPTION_UNAVAILABLE',
    ]);
    expect(body.subtotalCents).toBe(body.lines[0]!.lineTotalCents);
    expect(body.canPlaceOrder).toBe(false);
    expect(body.problems.map((p) => [p.code, p.lineIndex])).toEqual([
      ['NOT_FOUND', 1],
      ['OPTION_UNAVAILABLE', 2],
      ['OPTION_UNAVAILABLE', 3],
      ['OPTION_UNAVAILABLE', 4],
    ]);
  });

  it('charges no delivery fee when nothing in the cart can be ordered', async () => {
    const body = QuoteResponse.parse(await quote(pansi([pizza({ dishId: 'gone' })])));
    expect(body).toMatchObject({ subtotalCents: 0, deliveryFeeCents: 0, totalCents: 0 });
    expect(body.canPlaceOrder).toBe(false);
  });

  it('names an option that is no longer available', async () => {
    db.prepare('UPDATE dish_options SET is_available = 0 WHERE id = ?').run(option('Olives'));
    try {
      const body = QuoteResponse.parse(await quote(pansi([pizza()])));
      expect(body.lines[0]!.problem).toBe('OPTION_UNAVAILABLE');
      expect(body.problems).toEqual([
        {
          code: 'OPTION_UNAVAILABLE',
          message: 'Olives is no longer available for Margherita. Remove it and add it again.',
          lineIndex: 0,
        },
      ]);
    } finally {
      db.prepare('UPDATE dish_options SET is_available = 1 WHERE id = ?').run(option('Olives'));
    }
  });

  it('flags a duplicated option, a size on a dish without sizes and too many extras', async () => {
    const burgerId = 'american-spicy-burger-shop--smokin-burger';
    const res = await app.request(`/api/dishes/${burgerId}`);
    const burger = DishResponse.parse(await res.json()).dish;
    const burgerOption = (name: string) =>
      burger.optionGroups.flatMap((g) => g.options).find((o) => o.name === name)!.id;
    const medium = burgerOption('Medium');
    const extras = ['Bacon', 'Extra cheese', 'Avocado', 'Fried egg'].map(burgerOption);
    const line = (overrides: Partial<QuoteItem>): QuoteItem => ({
      dishId: burgerId,
      sizeId: null,
      optionIds: [medium],
      quantity: 1,
      ...overrides,
    });

    const body = QuoteResponse.parse(
      await quote({
        restaurantId: 'american-spicy-burger-shop',
        fulfillment: 'delivery',
        items: [
          line({}),
          line({ sizeId: size('16″') }), // a pizza size on a burger
          line({ optionIds: [medium, ...extras] }), // 4 extras, at most 3
        ],
      }),
    );
    expect(body.lines.map((l) => l.problem)).toEqual([
      null,
      'SIZE_UNAVAILABLE',
      'OPTION_UNAVAILABLE',
    ]);

    const dup = QuoteResponse.parse(
      await quote(
        pansi([pizza({ optionIds: [option('Classic'), option('Olives'), option('Olives')] })]),
      ),
    );
    expect(dup.lines[0]!.problem).toBe('OPTION_UNAVAILABLE');
  });

  it('flags a sold-out dish by name', async () => {
    const body = QuoteResponse.parse(
      await quote({
        restaurantId: 'rose-garden',
        fulfillment: 'delivery',
        items: [{ dishId: 'rose-garden--veggie-burger', sizeId: null, optionIds: [], quantity: 1 }],
      }),
    );
    expect(body.lines[0]!.problem).toBe('SOLD_OUT');
    expect(body.problems).toEqual([
      {
        code: 'ITEM_SOLD_OUT',
        message: 'Garden Veggie Burger is sold out. Remove it to continue.',
        lineIndex: 0,
      },
    ]);
  });

  it('says when the restaurant is closed or does not offer the chosen fulfillment', async () => {
    const closed = QuoteResponse.parse(
      await quote({
        restaurantId: 'green-fork',
        fulfillment: 'delivery',
        items: [{ dishId: 'green-fork--greek-salad', sizeId: null, optionIds: [], quantity: 1 }],
      }),
    );
    expect(closed.restaurant).toMatchObject({ isOpen: false, opensAt: '5:00 PM' });
    expect(closed.problems).toContainEqual({
      code: 'RESTAURANT_CLOSED',
      message: 'Green Fork is closed. It opens again at 5:00 PM.',
      lineIndex: null,
    });

    const noPickup = QuoteResponse.parse(
      await quote({
        restaurantId: 'american-spicy-burger-shop',
        fulfillment: 'pickup',
        items: [await withDefaults('american-spicy-burger-shop--smokin-burger')],
      }),
    );
    expect(noPickup.restaurant.offersPickup).toBe(false);
    expect(noPickup.problems.map((p) => p.code)).toEqual(['FULFILLMENT_UNAVAILABLE']);
  });

  it('rejects malformed requests and unknown restaurants', async () => {
    const tooMany = ApiErrorBody.parse(await quote(pansi([pizza({ quantity: 21 })]), 422));
    expect(tooMany.error.code).toBe('VALIDATION');
    expect(ApiErrorBody.parse(await quote(pansi([]), 422)).error.code).toBe('VALIDATION');
    expect(ApiErrorBody.parse(await quote('{not json', 422)).error.code).toBe('VALIDATION');
    const unknown = ApiErrorBody.parse(
      await quote({ ...pansi([pizza()]), restaurantId: 'nope' }, 404),
    );
    expect(unknown.error.code).toBe('NOT_FOUND');
  });

  it('refuses a body far bigger than any cart, before reading it as JSON', async () => {
    const huge = JSON.stringify({ ...pansi([pizza()]), padding: 'x'.repeat(MAX_BODY_BYTES) });
    const error = ApiErrorBody.parse(await quote(huge, 413));
    expect(error.error.code).toBe('VALIDATION');
  });
});
