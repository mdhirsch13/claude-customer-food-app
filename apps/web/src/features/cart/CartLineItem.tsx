import { formatCents } from '@food/shared';
import { FoodImage } from '../../ui/FoodImage';
import { MinusIcon, PlusIcon, TrashIcon } from '../../ui/icons';
import { MAX_QUANTITY } from '../dish/dishSelection';
import type { CartLine } from './cart';
import styles from './CartLineItem.module.css';

/** One cart line: picture, what was chosen, unit price, quantity stepper and remove. */
export function CartLineItem({
  line,
  onQuantityChange,
  onRemove,
}: {
  line: CartLine;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
}) {
  const { name, imageUrl, sizeLabel, optionNames, unitPriceCents } = line.snapshot;
  const details = [sizeLabel, ...optionNames].filter(Boolean).join(' · ');
  return (
    <li className={styles.line}>
      <FoodImage src={imageUrl} alt="" hint={name} className={styles.image} />
      <div className={styles.body}>
        <div className={styles.top}>
          <h3 className={styles.name}>{name}</h3>
          <button
            type="button"
            className={styles.remove}
            aria-label={`Remove ${name}`}
            onClick={onRemove}
          >
            <TrashIcon size={18} />
          </button>
        </div>
        {details ? <p className={styles.details}>{details}</p> : null}
        <div className={styles.bottom}>
          <p className={styles.price}>
            {formatCents(unitPriceCents)}
            <span className="visually-hidden"> each</span>
          </p>
          <div className={styles.stepper} role="group" aria-label={`Quantity of ${name}`}>
            <button
              type="button"
              aria-label={`Decrease ${name}`}
              disabled={line.quantity <= 1}
              onClick={() => onQuantityChange(line.quantity - 1)}
            >
              <MinusIcon size={14} strokeWidth={2.4} />
            </button>
            <span className={styles.count}>{line.quantity}</span>
            <button
              type="button"
              aria-label={`Increase ${name}`}
              disabled={line.quantity >= MAX_QUANTITY}
              onClick={() => onQuantityChange(line.quantity + 1)}
            >
              <PlusIcon size={14} strokeWidth={2.4} />
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}
