import type { Order } from '@food/shared';
import { describe, expect, it } from 'vitest';
import { fakeOrder } from '../test/fakeOrder';
import { ORDER_POLL_MS, ordersQuery } from './orders';

/** The list's refetch interval for the given cached orders. */
function intervalFor(orders: Order[] | undefined) {
  const { refetchInterval } = ordersQuery();
  if (typeof refetchInterval !== 'function') throw new Error('expected a function');
  return refetchInterval({ state: { data: orders } } as Parameters<typeof refetchInterval>[0]);
}

describe('ordersQuery polling', () => {
  it('polls while any order is active', () => {
    expect(intervalFor([fakeOrder('delivered'), fakeOrder('preparing')])).toBe(ORDER_POLL_MS);
  });

  it('stops once every order is done, and before the first load', () => {
    expect(intervalFor([fakeOrder('delivered'), fakeOrder('cancelled')])).toBe(false);
    expect(intervalFor([])).toBe(false);
    expect(intervalFor(undefined)).toBe(false);
  });
});
