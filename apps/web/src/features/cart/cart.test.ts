import { describe, expect, it } from 'vitest';
import {
  addOutcome,
  cartReducer,
  EMPTY_CART,
  estimatedSubtotalCents,
  isCart,
  itemCount,
  type NewLine,
} from './cart';

const roseGarden = { id: 'rose-garden', name: 'Rose Garden' };
const bistro = { id: 'burger-bistro', name: 'Burger Bistro' };

function line(overrides: Partial<NewLine> = {}): NewLine {
  return {
    dishId: 'burger',
    sizeId: null,
    optionIds: [],
    quantity: 1,
    snapshot: {
      name: 'Burger',
      imageUrl: null,
      sizeLabel: null,
      optionNames: [],
      unitPriceCents: 1000,
    },
    ...overrides,
  };
}

describe('cartReducer', () => {
  it('merges the same dish, size and options into one line', () => {
    let cart = cartReducer(EMPTY_CART, {
      type: 'add',
      restaurant: roseGarden,
      line: line({ optionIds: [2, 1] }),
    });
    cart = cartReducer(cart, {
      type: 'add',
      restaurant: roseGarden,
      line: line({ optionIds: [1, 2], quantity: 2 }),
    });
    expect(cart.lines).toHaveLength(1);
    expect(cart.lines[0]!.quantity).toBe(3);
  });

  it('keeps different options as separate lines', () => {
    let cart = cartReducer(EMPTY_CART, { type: 'add', restaurant: roseGarden, line: line() });
    cart = cartReducer(cart, {
      type: 'add',
      restaurant: roseGarden,
      line: line({ optionIds: [5] }),
    });
    expect(cart.lines).toHaveLength(2);
    expect(itemCount(cart)).toBe(2);
    expect(estimatedSubtotalCents(cart)).toBe(2000);
  });

  it('starts a new cart when adding from another restaurant', () => {
    let cart = cartReducer(EMPTY_CART, { type: 'add', restaurant: roseGarden, line: line() });
    cart = cartReducer(cart, { type: 'add', restaurant: bistro, line: line({ dishId: 'fries' }) });
    expect(cart.restaurant).toEqual(bistro);
    expect(cart.lines.map((l) => l.dishId)).toEqual(['fries']);
  });

  it('keeps quantities between 1 and 20', () => {
    let cart = cartReducer(EMPTY_CART, {
      type: 'add',
      restaurant: roseGarden,
      line: line({ quantity: 15 }),
    });
    cart = cartReducer(cart, { type: 'add', restaurant: roseGarden, line: line({ quantity: 10 }) });
    expect(cart.lines[0]!.quantity).toBe(20);
    cart = cartReducer(cart, { type: 'setQuantity', key: cart.lines[0]!.key, quantity: 0 });
    expect(cart.lines[0]!.quantity).toBe(1);
  });

  it('refills a new cart from past lines, replacing what was there', () => {
    const before = cartReducer(EMPTY_CART, { type: 'add', restaurant: roseGarden, line: line() });
    const cart = cartReducer(before, {
      type: 'refill',
      restaurant: bistro,
      lines: [line({ quantity: 2 }), line({ quantity: 1 }), line({ dishId: 'fries' })],
    });
    expect(cart.restaurant).toEqual(bistro);
    expect(cart.lines.map((l) => [l.dishId, l.quantity])).toEqual([
      ['burger', 3],
      ['fries', 1],
    ]);
  });

  it('forgets the restaurant when the last line is removed', () => {
    let cart = cartReducer(EMPTY_CART, { type: 'add', restaurant: roseGarden, line: line() });
    cart = cartReducer(cart, { type: 'remove', key: cart.lines[0]!.key });
    expect(cart).toEqual(EMPTY_CART);
  });
});

describe('addOutcome', () => {
  it('reports when an add stops at a limit', () => {
    const add = (l: NewLine) => ({ type: 'add' as const, restaurant: roseGarden, line: l });
    const cart = cartReducer(EMPTY_CART, add(line({ quantity: 15 })));
    expect(addOutcome(cart, add(line({ quantity: 5 })))).toBe('added');
    expect(addOutcome(cart, add(line({ quantity: 10 })))).toBe('limited');

    const full = {
      ...cart,
      lines: Array.from({ length: 50 }, (_, i) => ({ ...cart.lines[0]!, key: `k${i}` })),
    };
    expect(addOutcome(full, add(line({ dishId: 'fries' })))).toBe('full');
    // Another restaurant's add starts a new cart, so it always fits.
    expect(
      addOutcome(full, { type: 'add', restaurant: bistro, line: line({ dishId: 'fries' }) }),
    ).toBe('added');
  });
});

describe('isCart', () => {
  it('accepts this version and rejects anything else', () => {
    expect(isCart(EMPTY_CART)).toBe(true);
    expect(isCart({ ...EMPTY_CART, version: 0 })).toBe(false);
    expect(isCart('nope')).toBe(false);
  });
});
