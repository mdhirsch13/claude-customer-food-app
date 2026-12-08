/**
 * Cart quote contract (SPEC §6). The cart lives on the device; the server
 * prices it on request and says what, if anything, stops it being ordered.
 * The quote is the only source of prices the checkout shows (SPEC §1).
 */
import { z } from 'zod';
import { ErrorCode } from './errors';

/** Most of one item in a cart line. */
export const MAX_QUANTITY = 20;
/** Most different lines in one cart. */
export const MAX_LINES = 50;

export const Fulfillment = z.enum(['delivery', 'pickup']);
export type Fulfillment = z.infer<typeof Fulfillment>;

export const QuoteItem = z.object({
  dishId: z.string().min(1).max(80),
  sizeId: z.number().int().nullable(),
  optionIds: z.array(z.number().int()).max(20),
  quantity: z.number().int().min(1).max(MAX_QUANTITY),
});
export type QuoteItem = z.infer<typeof QuoteItem>;

export const QuoteRequest = z.object({
  restaurantId: z.string().min(1).max(80),
  fulfillment: Fulfillment,
  items: z.array(QuoteItem).min(1).max(MAX_LINES),
});
export type QuoteRequest = z.infer<typeof QuoteRequest>;

/**
 * Why a line can't be ordered as it is. The customer removes the line (or,
 * for a size or option, picks again on the dish screen).
 */
export const LineProblem = z.enum([
  'SOLD_OUT',
  'SIZE_UNAVAILABLE',
  'OPTION_UNAVAILABLE',
  'NOT_FOUND',
]);
export type LineProblem = z.infer<typeof LineProblem>;

/** One per request item, in the same order. */
export const QuoteLine = z.object({
  dishId: z.string(),
  sizeId: z.number().int().nullable(),
  optionIds: z.array(z.number().int()),
  /** Current names, so the cart can refresh what it shows. */
  name: z.string(),
  sizeLabel: z.string().nullable(),
  optionNames: z.array(z.string()),
  imageUrl: z.string().nullable(),
  unitPriceCents: z.number().int().nonnegative(),
  quantity: z.number().int().positive(),
  /** 0 when the line has a problem: it isn't part of the order. */
  lineTotalCents: z.number().int().nonnegative(),
  problem: LineProblem.nullable(),
});
export type QuoteLine = z.infer<typeof QuoteLine>;

export const QuoteResponse = z.object({
  lines: z.array(QuoteLine),
  /** Lines without a problem only. */
  subtotalCents: z.number().int().nonnegative(),
  /** 0 for pickup, and when no line can be ordered. */
  deliveryFeeCents: z.number().int().nonnegative(),
  totalCents: z.number().int().nonnegative(),
  restaurant: z.object({
    id: z.string(),
    name: z.string(),
    isOpen: z.boolean(),
    opensAt: z.string().nullable(),
    offersDelivery: z.boolean(),
    offersPickup: z.boolean(),
  }),
  /** True when `problems` is empty. */
  canPlaceOrder: z.boolean(),
  /** What stops the order, in words the customer can read. */
  problems: z.array(
    z.object({
      code: ErrorCode,
      message: z.string(),
      /** The line this is about, by position in `lines`; null for the restaurant itself. */
      lineIndex: z.number().int().nonnegative().nullable(),
    }),
  ),
});
export type QuoteResponse = z.infer<typeof QuoteResponse>;
