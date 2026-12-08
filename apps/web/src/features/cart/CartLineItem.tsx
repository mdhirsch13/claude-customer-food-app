import { formatCents } from '@food/shared';
import { FoodImage } from '../../ui/FoodImage';
import { TrashIcon } from '../../ui/icons';
import { QuantityStepper } from '../../ui/QuantityStepper';
import { MAX_QUANTITY, type CartLine } from './cart';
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
          <QuantityStepper
            value={line.quantity}
            max={MAX_QUANTITY}
            onChange={onQuantityChange}
            itemName={name}
            size="small"
          />
        </div>
      </div>
    </li>
  );
}
