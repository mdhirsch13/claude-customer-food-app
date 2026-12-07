import { formatCents, type DishDetail } from '@food/shared';
import { Button } from '../../ui/Button';
import { MinusIcon, PlusIcon } from '../../ui/icons';
import {
  MAX_QUANTITY,
  missingRequiredGroups,
  totalPriceCents,
  type DishSelection,
} from './dishSelection';
import styles from './DishOrderPanel.module.css';

/**
 * Bottom panel: live price, quantity stepper and the main action.
 * Add to cart is wired up in M3; for now it explains why it's inactive.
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
  const missing = missingRequiredGroups(dish, selection);
  const closed = !dish.restaurant.isOpen;
  const setQuantity = (quantity: number) =>
    onChange({ ...selection, quantity: Math.min(MAX_QUANTITY, Math.max(1, quantity)) });

  let blocker: string | null = null;
  if (dish.isSoldOut) blocker = 'Sold out';
  else if (closed) blocker = `Closed · Opens ${dish.restaurant.opensAt ?? 'later'}`;
  else if (missing.length > 0)
    blocker = `Choose ${missing.map((g) => g.name.toLowerCase()).join(' and ')}`;

  return (
    <div className={styles.panel}>
      <div className={styles.row}>
        <p className={styles.price} aria-live="polite">
          <span className="visually-hidden">Total </span>
          {formatCents(totalPriceCents(dish, selection))}
        </p>
        <div className={styles.stepper} role="group" aria-label="Quantity">
          <button
            type="button"
            aria-label="Decrease quantity"
            disabled={selection.quantity <= 1}
            onClick={() => setQuantity(selection.quantity - 1)}
          >
            <MinusIcon size={16} strokeWidth={2.4} />
          </button>
          <output aria-live="polite" aria-label={`Quantity ${selection.quantity}`}>
            {selection.quantity}
          </output>
          <button
            type="button"
            aria-label="Increase quantity"
            disabled={selection.quantity >= MAX_QUANTITY}
            onClick={() => setQuantity(selection.quantity + 1)}
          >
            <PlusIcon size={16} strokeWidth={2.4} />
          </button>
        </div>
      </div>
      <Button block disabled aria-describedby="add-note">
        {blocker ?? 'Add to cart'}
      </Button>
      <p id="add-note" className={styles.note}>
        {blocker ? null : 'Ordering opens in the next milestone (cart and checkout).'}
      </p>
    </div>
  );
}
