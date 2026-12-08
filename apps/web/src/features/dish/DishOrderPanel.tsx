import { formatCents, type DishDetail } from '@food/shared';
import { useEffect, useState } from 'react';
import { Button } from '../../ui/Button';
import { QuantityStepper } from '../../ui/QuantityStepper';
import { MAX_QUANTITY } from '../cart/cart';
import { useAddToCart } from '../cart/useAddToCart';
import {
  missingRequiredGroups,
  selectionLabels,
  totalPriceCents,
  unitPriceCents,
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
  const [announcement, setAnnouncement] = useState('');
  // Shown, not just announced, when the add didn't go as asked.
  const [notice, setNotice] = useState('');
  const { add, confirmDialog } = useAddToCart(({ status, message }) => {
    setAnnouncement(status === 'added' ? message : '');
    setNotice(status === 'added' ? '' : message);
    setAdded(status !== 'failed');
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

  function addToCart() {
    add({
      type: 'add',
      restaurant: { id: dish.restaurant.id, name: dish.restaurant.name },
      line: {
        dishId: dish.id,
        sizeId: selection.sizeId,
        optionIds: Object.values(selection.options).flat(),
        quantity: selection.quantity,
        snapshot: {
          name: dish.name,
          imageUrl: dish.image.url,
          ...selectionLabels(dish, selection),
          unitPriceCents: unitPriceCents(dish, selection),
        },
      },
    });
  }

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
      <p className={styles.notice} role="alert">
        {notice}
      </p>
      <p className="visually-hidden" role="status">
        {announcement}
      </p>
      {confirmDialog}
    </div>
  );
}
