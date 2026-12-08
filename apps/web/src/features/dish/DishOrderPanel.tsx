import { formatCents, type DishDetail } from '@food/shared';
import { useEffect, useState } from 'react';
import { useCloseOverlay } from '../../app/overlay';
import { Button } from '../../ui/Button';
import { QuantityStepper } from '../../ui/QuantityStepper';
import { MAX_QUANTITY } from '../cart/cart';
import { clearCartFeedback } from '../cart/cartFeedback';
import { useAddToCart } from '../cart/useAddToCart';
import {
  cartAddAction,
  missingRequiredGroups,
  totalPriceCents,
  type DishSelection,
} from './dishSelection';
import styles from './DishOrderPanel.module.css';

/**
 * Bottom panel: live price, quantity stepper and Add to cart. When something
 * blocks the order, the button is disabled and says what it is.
 */
export function DishOrderPanel({
  dish,
  selection,
  onChange,
}: {
  dish: DishDetail;
  selection: DishSelection;
  onChange: (next: DishSelection) => void;
}) {
  const [added, setAdded] = useState(false);
  // The desktop modal's own message for a failed add; the cart sheet would be hidden under it.
  const [failure, setFailure] = useState<string | null>(null);
  // The cart sheet shows and announces the result; the button just confirms it.
  // In the desktop modal, an add closes it, so the cart sheet shows on the page underneath.
  // A failure keeps it open with the choices made, and says why here.
  const closeOverlay = useCloseOverlay();
  const { add, confirmDialog } = useAddToCart(({ status, message }) => {
    if (status === 'failed' && closeOverlay) {
      clearCartFeedback();
      setFailure(message);
      return;
    }
    setFailure(null);
    setAdded(status !== 'failed');
    closeOverlay?.();
  });
  const missing = missingRequiredGroups(dish, selection);
  const closed = !dish.restaurant.isOpen;
  const setQuantity = (quantity: number) =>
    onChange({ ...selection, quantity: Math.min(MAX_QUANTITY, Math.max(1, quantity)) });

  let blocker: string | null = null;
  if (dish.isSoldOut) blocker = 'Sold out';
  else if (closed) blocker = `Closed · Opens ${dish.restaurant.opensAt ?? 'later'}`;
  else if (missing.length > 0)
    blocker = `Choose ${missing.map((g) => g.name.toLowerCase()).join(' and ')}`;

  // The button reads "Added" briefly, then goes back to "Add to cart".
  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 2000);
    return () => clearTimeout(timer);
  }, [added]);

  const addToCart = () => add(cartAddAction(dish, selection));

  return (
    <div className={styles.panel}>
      <div className={styles.row}>
        <p className={styles.price} aria-live="polite">
          <span className="visually-hidden">Total </span>
          {formatCents(totalPriceCents(dish, selection))}
        </p>
        <QuantityStepper
          value={selection.quantity}
          max={MAX_QUANTITY}
          onChange={setQuantity}
          announce
        />
      </div>
      <Button block disabled={blocker !== null} onClick={addToCart}>
        {blocker ?? (added ? 'Added to cart' : 'Add to cart')}
      </Button>
      <p role="alert" className={styles.failure}>
        {failure}
      </p>
      {confirmDialog}
    </div>
  );
}
