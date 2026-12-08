/**
 * Placing and reading orders (SPEC §1, §6). An order is priced again with the
 * cart quote, so the server, not the device, decides what is charged.
 */
import { choiceLabel, type Order, type OrderStatus, type PlaceOrderRequest } from '@food/shared';
import { createHash, randomUUID } from 'node:crypto';
import type { CatalogRepository } from '../db/repositories/catalogRepository';
import type { OrderRow, OrdersRepository } from '../db/repositories/ordersRepository';
import { ServiceError, notFound } from './errors';
import type { CartService } from './cartService';
import { orderProgress } from './orderTimeline';
import { groupBy, type PhotoUrl } from './rows';

/**
 * What an idempotency key was used for. The request has been parsed by its
 * zod schema, so its keys always come in the same order.
 */
const fingerprint = (request: PlaceOrderRequest) =>
  createHash('sha256').update(JSON.stringify(request)).digest('hex');

export interface OrderServiceDeps {
  orders: OrdersRepository;
  catalog: CatalogRepository;
  cart: CartService;
  photoUrl: PhotoUrl;
  now: () => Date;
}

export function createOrderService({ orders, catalog, cart, photoUrl, now }: OrderServiceDeps) {
  /** Builds API orders from rows, loading items for all of them at once. */
  function toOrders(rows: OrderRow[]): Order[] {
    const items = orders.listItems(rows.map((r) => r.id));
    const optionsByItem = groupBy(
      orders.listItemOptions(items.map((i) => i.id)),
      (o) => o.order_item_id,
    );
    const itemsByOrder = groupBy(items, (i) => i.order_id);
    const time = now();
    return rows.map((row) => ({
      id: row.id,
      shortCode: `#${row.id.slice(0, 4).toUpperCase()}`,
      restaurant: {
        id: row.restaurant_id,
        name: row.restaurant_name,
        imageUrl: row.restaurant_image_url ? photoUrl(row.restaurant_image_url) : null,
      },
      fulfillment: row.fulfillment,
      addressLabel: row.address_label,
      items: (itemsByOrder.get(row.id) ?? []).map((item) => {
        const options = optionsByItem.get(item.id) ?? [];
        return {
          dishId: item.dish_id,
          sizeId: item.size_id,
          optionIds: options.map((o) => o.option_id),
          name: item.dish_name,
          sizeLabel: item.size_label,
          optionNames: options.map((o) => o.option_name),
          unitPriceCents: item.unit_price_cents,
          quantity: item.quantity,
        };
      }),
      subtotalCents: row.subtotal_cents,
      deliveryFeeCents: row.delivery_fee_cents,
      totalCents: row.total_cents,
      placedAt: row.placed_at,
      ...orderProgress(
        { placedAt: row.placed_at, fulfillment: row.fulfillment, cancelAtStep: row.cancel_at_step },
        time,
      ),
    }));
  }

  function toOrder(row: OrderRow): Order {
    return toOrders([row])[0]!;
  }

  return {
    /**
     * Places the order, or returns the one already placed with this key, so a
     * retry after a lost response never creates a second order. Reads and
     * writes are synchronous (better-sqlite3), so two requests can't interleave.
     */
    place(
      clientId: string,
      idempotencyKey: string,
      request: PlaceOrderRequest,
      /** Demo Mode `restaurant_cancels`: the step at which the restaurant will cancel it. */
      cancelAtStep: OrderStatus | null = null,
    ): { order: Order; created: boolean } {
      const requestHash = fingerprint(request);
      const existing = orders.findByIdempotencyKey(clientId, idempotencyKey);
      if (existing) {
        // A retry sends the same request. A different one with the same key is a client bug,
        // and answering with the first order would hide it.
        if (existing.request_hash !== requestHash) {
          throw new ServiceError(
            'IDEMPOTENCY_KEY_REUSED',
            'This checkout was already used for a different order. Please try again.',
          );
        }
        return { order: toOrder(existing), created: false };
      }

      // Checked first, so an unknown restaurant is a 404, as in the quote, not MIXED_RESTAURANTS.
      if (!catalog.getRestaurant(request.restaurantId)) throw notFound('Restaurant');
      const dishIds = [...new Set(request.items.map((i) => i.dishId))];
      if (catalog.getDishes(dishIds).some((d) => d.restaurant_id !== request.restaurantId)) {
        throw new ServiceError(
          'MIXED_RESTAURANTS',
          'An order can only hold items from one restaurant.',
        );
      }
      if (request.fulfillment === 'delivery' && request.addressLabel === null) {
        throw new ServiceError('VALIDATION', 'Choose a delivery address.');
      }

      const quote = cart.quote(request);
      const [problem] = quote.problems;
      if (problem) {
        throw new ServiceError(problem.code, problem.message, { problems: quote.problems });
      }
      if (quote.totalCents !== request.expectedTotalCents) {
        throw new ServiceError(
          'PRICE_CHANGED',
          'Prices have changed since you opened your cart. Check the new total.',
          { totalCents: quote.totalCents },
        );
      }

      const optionsById = new Map(
        catalog.getOptions(request.items.flatMap((i) => i.optionIds)).map((o) => [o.id, o]),
      );
      const groupsById = new Map(catalog.listOptionGroups(dishIds).map((g) => [g.id, g]));
      const id = randomUUID();
      orders.insert({
        id,
        clientId,
        idempotencyKey,
        requestHash,
        restaurantId: request.restaurantId,
        fulfillment: request.fulfillment,
        addressLabel: request.fulfillment === 'delivery' ? request.addressLabel : null,
        subtotalCents: quote.subtotalCents,
        deliveryFeeCents: quote.deliveryFeeCents,
        totalCents: quote.totalCents,
        placedAt: now().toISOString(),
        cancelAtStep,
        items: quote.lines.map((line) => ({
          dishId: line.dishId,
          sizeId: line.sizeId,
          name: line.name,
          sizeLabel: line.sizeLabel,
          unitPriceCents: line.unitPriceCents,
          quantity: line.quantity,
          // Snapshot the label the cart showed ("Doneness: Medium"), not the bare option name.
          options: line.optionIds.map((optionId) => {
            const option = optionsById.get(optionId)!;
            const name = choiceLabel(groupsById.get(option.group_id)!, option.name);
            return { id: option.id, name, priceCents: option.price_cents };
          }),
        })),
      });
      return { order: toOrder(orders.get(clientId, id)!), created: true };
    },

    /** True when this key already placed an order, so a retry returns it. */
    wasPlaced(clientId: string, idempotencyKey: string): boolean {
      return orders.findByIdempotencyKey(clientId, idempotencyKey) !== undefined;
    },

    get(clientId: string, id: string): Order {
      const row = orders.get(clientId, id);
      if (!row) throw notFound('Order');
      return toOrder(row);
    },

    /** Newest first. */
    list(clientId: string): Order[] {
      return toOrders(orders.list(clientId));
    },
  };
}

export type OrderService = ReturnType<typeof createOrderService>;
