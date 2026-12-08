/** An Order as GET /api/orders/:id returns it, for component tests. */
import type { Order, OrderStatus } from '@food/shared';

const STEPS = ['confirmed', 'preparing', 'on_the_way', 'delivered'] as const;

/** A delivery order of 2 Margheritas from Pansi, at the given step. */
export function fakeOrder(
  status: OrderStatus = 'confirmed',
  overrides: Partial<Order> = {},
): Order {
  const reached = status === 'cancelled' ? 1 : STEPS.indexOf(status as (typeof STEPS)[number]) + 1;
  const at = (i: number) => `2026-12-08T18:0${i}:00.000Z`;
  const timeline =
    status === 'cancelled'
      ? [
          { status: 'confirmed' as const, at: at(0), done: true },
          { status: 'cancelled' as const, at: at(1), done: true },
        ]
      : STEPS.map((s, i) => ({ status: s, at: i < reached ? at(i) : null, done: i < reached }));
  return {
    id: '4f2a9c1e-0000-4000-8000-000000000001',
    shortCode: '#4F2A',
    restaurant: { id: 'pansi-restaurant', name: 'Pansi Restaurant', imageUrl: null },
    fulfillment: 'delivery',
    addressLabel: 'Home',
    items: [
      {
        dishId: 'pansi-restaurant--margherita-pizza',
        sizeId: 15,
        optionIds: [73],
        name: 'Margherita',
        sizeLabel: '16″',
        optionNames: ['Crust: Classic'],
        unitPriceCents: 2299,
        quantity: 2,
      },
    ],
    subtotalCents: 4598,
    deliveryFeeCents: 299,
    totalCents: 4897,
    placedAt: at(0),
    status,
    timeline,
    estimatedReadyAt: at(3),
    isActive: !['delivered', 'picked_up', 'cancelled'].includes(status),
    ...overrides,
  };
}
