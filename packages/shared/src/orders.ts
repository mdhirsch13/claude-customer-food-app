/**
 * Orders contract (SPEC §6). An order is placed from the device's cart, priced
 * again by the server, and scoped to the browser that placed it (`X-Client-Id`).
 */
import { z } from 'zod';
import { Fulfillment, QuoteRequest } from './cart';

/** Identifies the browser (SPEC §1: no login). A UUID kept in localStorage. */
export const CLIENT_ID_HEADER = 'X-Client-Id';
/** One per checkout attempt, so a retry returns the order it already placed. */
export const IDEMPOTENCY_KEY_HEADER = 'Idempotency-Key';

export const PlaceOrderRequest = QuoteRequest.extend({
  /** The delivery address's name ("Home"); null for pickup. */
  addressLabel: z.string().trim().min(1).max(80).nullable(),
  /** The total the customer saw. A different total from the server is 409 PRICE_CHANGED. */
  expectedTotalCents: z.number().int().nonnegative(),
});
export type PlaceOrderRequest = z.infer<typeof PlaceOrderRequest>;

export const OrderStatus = z.enum([
  'confirmed',
  'preparing',
  'on_the_way',
  'ready_for_pickup',
  'delivered',
  'picked_up',
  'cancelled',
]);
export type OrderStatus = z.infer<typeof OrderStatus>;

export const OrderItem = z.object({
  dishId: z.string(),
  /** With the option ids, enough to put the item back in a cart. */
  sizeId: z.number().int().nullable(),
  optionIds: z.array(z.number().int()),
  /** Snapshots from when the order was placed. */
  name: z.string(),
  sizeLabel: z.string().nullable(),
  optionNames: z.array(z.string()),
  /** Includes options. */
  unitPriceCents: z.number().int().nonnegative(),
  quantity: z.number().int().positive(),
});
export type OrderItem = z.infer<typeof OrderItem>;

export const TimelineStep = z.object({
  status: OrderStatus,
  /** When the step was reached; null while it is still ahead. */
  at: z.iso.datetime().nullable(),
  done: z.boolean(),
});
export type TimelineStep = z.infer<typeof TimelineStep>;

export const Order = z.object({
  id: z.uuid(),
  /** Short, readable reference for display, e.g. "#4F2A". */
  shortCode: z.string(),
  restaurant: z.object({ id: z.string(), name: z.string(), imageUrl: z.string().nullable() }),
  fulfillment: Fulfillment,
  addressLabel: z.string().nullable(),
  items: z.array(OrderItem),
  subtotalCents: z.number().int().nonnegative(),
  deliveryFeeCents: z.number().int().nonnegative(),
  totalCents: z.number().int().nonnegative(),
  placedAt: z.iso.datetime(),
  status: OrderStatus,
  /** Every step for this fulfillment, in order, for the tracker. */
  timeline: z.array(TimelineStep),
  /** When it is expected to be delivered or ready to collect. */
  estimatedReadyAt: z.iso.datetime(),
  /** False once delivered, picked up or cancelled: nothing more will change. */
  isActive: z.boolean(),
});
export type Order = z.infer<typeof Order>;

export const OrderResponse = z.object({ order: Order });
export type OrderResponse = z.infer<typeof OrderResponse>;

export const OrdersResponse = z.object({ orders: z.array(Order) });
export type OrdersResponse = z.infer<typeof OrdersResponse>;
