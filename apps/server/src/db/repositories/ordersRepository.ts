/**
 * All order SQL lives here. Orders keep snapshots of names and prices, so
 * history stays right when the menu changes (SPEC §5).
 */
import type { Fulfillment, OrderStatus } from '@food/shared';
import type { Db } from '../connection';
import { placeholders } from '../sql';

export interface OrderRow {
  id: string;
  client_id: string;
  idempotency_key: string;
  request_hash: string;
  restaurant_id: string;
  restaurant_name: string;
  restaurant_image_url: string | null;
  fulfillment: Fulfillment;
  address_label: string | null;
  subtotal_cents: number;
  delivery_fee_cents: number;
  total_cents: number;
  placed_at: string;
  cancel_at_step: OrderStatus | null;
}

export interface OrderItemRow {
  id: number;
  order_id: string;
  dish_id: string;
  size_id: number | null;
  dish_name: string;
  size_label: string | null;
  unit_price_cents: number;
  quantity: number;
}

export interface OrderItemOptionRow {
  order_item_id: number;
  option_id: number;
  option_name: string;
  price_cents: number;
}

export interface NewOrder {
  id: string;
  clientId: string;
  idempotencyKey: string;
  requestHash: string;
  restaurantId: string;
  fulfillment: Fulfillment;
  addressLabel: string | null;
  subtotalCents: number;
  deliveryFeeCents: number;
  totalCents: number;
  placedAt: string;
  cancelAtStep: OrderStatus | null;
  items: {
    dishId: string;
    sizeId: number | null;
    name: string;
    sizeLabel: string | null;
    unitPriceCents: number;
    quantity: number;
    options: { id: number; name: string; priceCents: number }[];
  }[];
}

const ORDER_SELECT = `
  SELECT o.*, r.name AS restaurant_name,
    (SELECT url FROM restaurant_images
      WHERE restaurant_id = o.restaurant_id ORDER BY position LIMIT 1) AS restaurant_image_url
  FROM orders o
  JOIN restaurants r ON r.id = o.restaurant_id`;

/** The newest orders a browser sees in its history. */
export const ORDER_HISTORY_LIMIT = 50;

export function createOrdersRepository(db: Db) {
  const insertOrder = db.prepare(
    `INSERT INTO orders (id, client_id, idempotency_key, request_hash, restaurant_id, fulfillment, address_label,
       subtotal_cents, delivery_fee_cents, total_cents, placed_at, cancel_at_step)
     VALUES (@id, @clientId, @idempotencyKey, @requestHash, @restaurantId, @fulfillment, @addressLabel,
       @subtotalCents, @deliveryFeeCents, @totalCents, @placedAt, @cancelAtStep)`,
  );
  const insertItem = db.prepare(
    `INSERT INTO order_items (order_id, dish_id, size_id, dish_name, size_label, unit_price_cents, quantity)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  );
  const insertOption = db.prepare(
    `INSERT INTO order_item_options (order_item_id, option_id, option_name, price_cents)
     VALUES (?, ?, ?, ?)`,
  );

  return {
    /** The order and its items are written together or not at all. */
    insert: db.transaction((order: NewOrder) => {
      const { items, ...row } = order;
      insertOrder.run(row);
      for (const item of items) {
        const { lastInsertRowid } = insertItem.run(
          order.id,
          item.dishId,
          item.sizeId,
          item.name,
          item.sizeLabel,
          item.unitPriceCents,
          item.quantity,
        );
        for (const option of item.options) {
          insertOption.run(lastInsertRowid, option.id, option.name, option.priceCents);
        }
      }
    }),

    findByIdempotencyKey(clientId: string, key: string): OrderRow | undefined {
      return db
        .prepare(`${ORDER_SELECT} WHERE o.client_id = ? AND o.idempotency_key = ?`)
        .get(clientId, key) as OrderRow | undefined;
    },

    /** Only the browser that placed an order can read it. */
    get(clientId: string, id: string): OrderRow | undefined {
      return db.prepare(`${ORDER_SELECT} WHERE o.client_id = ? AND o.id = ?`).get(clientId, id) as
        OrderRow | undefined;
    },

    /** Newest first; orders placed in the same millisecond, last placed first. */
    list(clientId: string): OrderRow[] {
      return db
        .prepare(
          `${ORDER_SELECT} WHERE o.client_id = ? ORDER BY o.placed_at DESC, o.rowid DESC LIMIT ?`,
        )
        .all(clientId, ORDER_HISTORY_LIMIT) as OrderRow[];
    },

    /** Items in the order they were placed. */
    listItems(orderIds: string[]): OrderItemRow[] {
      if (orderIds.length === 0) return [];
      return db
        .prepare(
          `SELECT * FROM order_items WHERE order_id IN (${placeholders(orderIds.length)}) ORDER BY id`,
        )
        .all(...orderIds) as OrderItemRow[];
    },

    listItemOptions(itemIds: number[]): OrderItemOptionRow[] {
      if (itemIds.length === 0) return [];
      return db
        .prepare(
          `SELECT * FROM order_item_options
           WHERE order_item_id IN (${placeholders(itemIds.length)}) ORDER BY rowid`,
        )
        .all(...itemIds) as OrderItemOptionRow[];
    },
  };
}

export type OrdersRepository = ReturnType<typeof createOrdersRepository>;
