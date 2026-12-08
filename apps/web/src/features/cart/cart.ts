/**
 * The cart is client state (SPEC §7): what the customer picked, plus a
 * snapshot of names and prices so it renders instantly. The snapshot is for
 * display only; the server prices the order (SPEC §1).
 */
import { MAX_LINES, MAX_QUANTITY } from '@food/shared';
import { z } from 'zod';

/** The same limits the quote API accepts, so a saved cart can always be priced. */
export { MAX_LINES, MAX_QUANTITY };

/** Bump when the stored shape changes; carts saved under another version are dropped. */
export const CART_VERSION = 1;

const CartLine = z.object({
  /** Same dish, size and options share a key, so adding them again merges the lines. */
  key: z.string(),
  dishId: z.string(),
  sizeId: z.number().int().nullable(),
  optionIds: z.array(z.number().int()),
  quantity: z.number().int().min(1).max(MAX_QUANTITY),
  snapshot: z.object({
    name: z.string(),
    imageUrl: z.string().nullable(),
    sizeLabel: z.string().nullable(),
    optionNames: z.array(z.string()),
    unitPriceCents: z.number().int().nonnegative(),
  }),
});
export type CartLine = z.infer<typeof CartLine>;

const CartSchema = z.object({
  version: z.literal(CART_VERSION),
  restaurant: z.object({ id: z.string(), name: z.string() }).nullable(),
  lines: z.array(CartLine).max(MAX_LINES),
});
export type Cart = z.infer<typeof CartSchema>;

export const EMPTY_CART: Cart = { version: CART_VERSION, restaurant: null, lines: [] };

export type NewLine = Omit<CartLine, 'key'>;

export type CartAction =
  | { type: 'add'; restaurant: { id: string; name: string }; line: NewLine }
  | { type: 'setQuantity'; key: string; quantity: number }
  | { type: 'remove'; key: string }
  | { type: 'clear' }
  /** A new cart holding just these lines, e.g. from a past order (Order again). */
  | { type: 'refill'; restaurant: { id: string; name: string }; lines: NewLine[] };

export function lineKey(dishId: string, sizeId: number | null, optionIds: number[]): string {
  return [dishId, sizeId ?? '-', [...optionIds].sort((a, b) => a - b).join(',')].join('|');
}

const clampQuantity = (quantity: number) => Math.min(MAX_QUANTITY, Math.max(1, quantity));

/**
 * Pure cart reducer. Adding from another restaurant replaces the cart: the
 * screen asks first (D1), so by the time an add arrives the customer agreed.
 */
export function cartReducer(cart: Cart, action: CartAction): Cart {
  switch (action.type) {
    case 'add': {
      const base = cart.restaurant?.id === action.restaurant.id ? cart : EMPTY_CART;
      const optionIds = [...action.line.optionIds].sort((a, b) => a - b);
      const key = lineKey(action.line.dishId, action.line.sizeId, optionIds);
      const existing = base.lines.find((l) => l.key === key);
      if (existing) {
        return {
          ...base,
          restaurant: action.restaurant,
          lines: base.lines.map((l) =>
            l.key === key
              ? {
                  ...l,
                  quantity: clampQuantity(l.quantity + action.line.quantity),
                  snapshot: action.line.snapshot,
                }
              : l,
          ),
        };
      }
      if (base.lines.length >= MAX_LINES) return base;
      const line: CartLine = {
        ...action.line,
        optionIds,
        key,
        quantity: clampQuantity(action.line.quantity),
      };
      return { ...base, restaurant: action.restaurant, lines: [...base.lines, line] };
    }
    case 'setQuantity':
      return {
        ...cart,
        lines: cart.lines.map((l) =>
          l.key === action.key ? { ...l, quantity: clampQuantity(action.quantity) } : l,
        ),
      };
    case 'remove': {
      const lines = cart.lines.filter((l) => l.key !== action.key);
      return lines.length === 0 ? EMPTY_CART : { ...cart, lines };
    }
    case 'clear':
      return EMPTY_CART;
    case 'refill':
      // Each line is added as if picked again, so the same merging and limits apply.
      return action.lines.reduce(
        (next, line) => cartReducer(next, { type: 'add', restaurant: action.restaurant, line }),
        EMPTY_CART,
      );
  }
}

/**
 * What an add would do: 'added' in full, 'limited' when the line hits the
 * quantity limit, or 'full' when a new line wouldn't fit (MAX_LINES).
 */
export function addOutcome(
  cart: Cart,
  action: Extract<CartAction, { type: 'add' }>,
): 'added' | 'limited' | 'full' {
  const base = cart.restaurant?.id === action.restaurant.id ? cart : EMPTY_CART;
  const key = lineKey(action.line.dishId, action.line.sizeId, action.line.optionIds);
  const before = base.lines.find((l) => l.key === key)?.quantity ?? 0;
  const after = cartReducer(cart, action).lines.find((l) => l.key === key)?.quantity;
  if (after === undefined) return 'full';
  return after - before < action.line.quantity ? 'limited' : 'added';
}

export function itemCount(cart: Cart): number {
  return cart.lines.reduce((sum, l) => sum + l.quantity, 0);
}

/** From the snapshot, so only an estimate until the server quotes it. */
export function estimatedSubtotalCents(cart: Cart): number {
  return cart.lines.reduce((sum, l) => sum + l.snapshot.unitPriceCents * l.quantity, 0);
}

/** True for a well-formed cart saved by this version of the app; anything else is discarded. */
export function isCart(value: unknown): value is Cart {
  return CartSchema.safeParse(value).success;
}
