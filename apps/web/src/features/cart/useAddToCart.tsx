import { formatCents } from '@food/shared';
import { useLayoutEffect, useRef, useState } from 'react';
import { Button } from '../../ui/Button';
import { Dialog } from '../../ui/Dialog';
import {
  addOutcome,
  cartReducer,
  estimatedSubtotalCents,
  itemCount,
  MAX_LINES,
  MAX_QUANTITY,
  type CartAction,
} from './cart';
import { showCartFeedback } from './cartFeedback';
import { useCart } from './useCart';
import styles from './useAddToCart.module.css';

type AddAction = Extract<CartAction, { type: 'add' }>;

/**
 * 'added' in full; 'limited' when the line stopped at the quantity limit;
 * 'failed' when nothing was added (cart full, or storage unavailable).
 */
export type AddResult = { status: 'added' | 'limited' | 'failed'; message: string };

/**
 * Adds to the cart, asking first when the cart holds another restaurant's
 * items (D1). Render `confirmDialog` next to the button that calls `add`.
 * Every result goes to the cart sheet, e.g. "Added Margherita to cart. 2 items,
 * $37.98"; `onResult` also gets it, for feedback on the button itself.
 */
export function useAddToCart(onResult?: (result: AddResult) => void) {
  const { cart, dispatch } = useCart();
  const [pending, setPending] = useState<AddAction | null>(null);
  const keepButtonRef = useRef<HTMLButtonElement>(null);
  // The cart as of now, not as of the render that made `add`: quick add awaits
  // a fetch first, and another add may have landed meanwhile (D1).
  const cartRef = useRef(cart);
  useLayoutEffect(() => {
    cartRef.current = cart;
  });

  function report(action: AddAction, result: AddResult) {
    const { name, imageUrl } = action.line.snapshot;
    showCartFeedback({ ...result, item: { name, imageUrl } });
    onResult?.(result);
  }

  function commit(action: AddAction) {
    const { name } = action.line.snapshot;
    const cart = cartRef.current;
    const outcome = addOutcome(cart, action);
    if (outcome === 'full') {
      report(action, {
        status: 'failed',
        message: `Your cart can hold up to ${MAX_LINES} different items. Remove one to add ${name}.`,
      });
      return;
    }
    if (!dispatch(action)) {
      report(action, {
        status: 'failed',
        message: "Couldn't save your cart on this device. Check that site storage is allowed.",
      });
      return;
    }
    const next = cartReducer(cart, action);
    cartRef.current = next;
    const count = itemCount(next);
    const summary = `${count} ${count === 1 ? 'item' : 'items'}, ${formatCents(estimatedSubtotalCents(next))}`;
    report(
      action,
      outcome === 'limited'
        ? {
            status: 'limited',
            message: `You can have up to ${MAX_QUANTITY} of one item, so your cart has ${MAX_QUANTITY} ${name}. ${summary}`,
          }
        : { status: 'added', message: `Added ${name} to cart. ${summary}` },
    );
  }

  function add(action: AddAction) {
    const cart = cartRef.current;
    const otherRestaurant = cart.restaurant !== null && cart.restaurant.id !== action.restaurant.id;
    if (otherRestaurant) setPending(action);
    else commit(action);
  }

  const confirmDialog = (
    <Dialog
      open={pending !== null}
      onOpenChange={(open) => !open && setPending(null)}
      title="Start a new order?"
      description={
        <>
          Your cart has items from <strong>{cart.restaurant?.name}</strong>. Adding this will clear
          them.
        </>
      }
      alert
      variant="center"
      onOpenAutoFocus={(event) => {
        // The safe choice gets focus, so Enter doesn't clear the cart (D1).
        event.preventDefault();
        keepButtonRef.current?.focus();
      }}
    >
      <div className={styles.actions}>
        <Button
          block
          onClick={() => {
            if (pending) commit(pending);
            setPending(null);
          }}
        >
          Start new order
        </Button>
        <Button ref={keepButtonRef} variant="secondary" block onClick={() => setPending(null)}>
          Keep current cart
        </Button>
      </div>
    </Dialog>
  );

  return { add, confirmDialog };
}
