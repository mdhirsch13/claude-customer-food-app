import { formatCents, type DishDetail } from '@food/shared';
import { useEffect, useState } from 'react';
import { Button } from '../../ui/Button';
import { MinusIcon, PlusIcon } from '../../ui/icons';
import { cartReducer, estimatedSubtotalCents, itemCount, type CartAction } from '../cart/cart';
import { useCart } from '../cart/useCart';
import {
  MAX_QUANTITY,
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
  const { cart, dispatch } = useCart();
  const [added, setAdded] = useState(false);
  const [announcement, setAnnouncement] = useState('');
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
    const action: CartAction = {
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
    };
    dispatch(action);
    // Announce from the cart as it will be, so the numbers match the badge.
    const next = cartReducer(cart, action);
    setAnnouncement(
      `Added ${dish.name} to cart. ${itemCount(next)} ${itemCount(next) === 1 ? 'item' : 'items'}, ${formatCents(estimatedSubtotalCents(next))}`,
    );
    setAdded(true);
  }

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
      <Button block disabled={blocker !== null} onClick={addToCart}>
        {blocker ?? (added ? 'Added to cart' : 'Add to cart')}
      </Button>
      <p className="visually-hidden" role="status">
        {announcement}
      </p>
    </div>
  );
}
