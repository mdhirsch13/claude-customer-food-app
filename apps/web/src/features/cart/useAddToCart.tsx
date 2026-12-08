import { formatCents } from '@food/shared';
import { useRef, useState } from 'react';
import { Button } from '../../ui/Button';
import { Dialog } from '../../ui/Dialog';
import { cartReducer, estimatedSubtotalCents, itemCount, type CartAction } from './cart';
import { useCart } from './useCart';
import styles from './useAddToCart.module.css';

type AddAction = Extract<CartAction, { type: 'add' }>;

/**
 * Adds to the cart, asking first when the cart holds another restaurant's
 * items (D1). Render `confirmDialog` next to the button that calls `add`.
 * `onAdded` gets the announcement text, e.g. "Added Margherita to cart. 2 items, $37.98".
 */
export function useAddToCart(onAdded: (message: string) => void) {
  const { cart, dispatch } = useCart();
  const [pending, setPending] = useState<AddAction | null>(null);
  const keepButtonRef = useRef<HTMLButtonElement>(null);

  function commit(action: AddAction) {
    const next = cartReducer(cart, action);
    dispatch(action);
    const count = itemCount(next);
    onAdded(
      `Added ${action.line.snapshot.name} to cart. ${count} ${count === 1 ? 'item' : 'items'}, ${formatCents(estimatedSubtotalCents(next))}`,
    );
  }

  function add(action: AddAction) {
    const otherRestaurant = cart.restaurant !== null && cart.restaurant.id !== action.restaurant.id;
    if (otherRestaurant) setPending(action);
    else commit(action);
  }

  const confirmDialog = (
    <Dialog
      open={pending !== null}
      onOpenChange={(open) => !open && setPending(null)}
      title="Start a new order?"
      variant="center"
      onOpenAutoFocus={(event) => {
        // The safe choice gets focus, so Enter doesn't clear the cart (D1).
        event.preventDefault();
        keepButtonRef.current?.focus();
      }}
    >
      <p className={styles.message}>
        Your cart has items from <strong>{cart.restaurant?.name}</strong>. Adding this will clear
        them.
      </p>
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
