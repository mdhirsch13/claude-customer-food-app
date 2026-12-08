import { formatCents, type LineProblem, type QuoteLine } from '@food/shared';
import { FoodImage } from '../../ui/FoodImage';
import { TrashIcon } from '../../ui/icons';
import { QuantityStepper } from '../../ui/QuantityStepper';
import { MAX_QUANTITY, type CartLine } from './cart';
import styles from './CartLineItem.module.css';

const PROBLEM_TEXT: Record<LineProblem, string> = {
  SOLD_OUT: 'Sold out. Remove it to continue.',
  NOT_FOUND: 'No longer on the menu. Remove it to continue.',
  SIZE_UNAVAILABLE: 'This size is no longer available. Remove it to continue.',
  OPTION_UNAVAILABLE: 'Some choices are no longer available. Remove it to continue.',
};

/**
 * One cart line: picture, what was chosen, unit price, quantity stepper and
 * remove. With the server's quote for the line, it shows the current price
 * (highlighting a change since it was added) or why it can't be ordered.
 */
export function CartLineItem({
  line,
  quoted,
  onQuantityChange,
  onRemove,
}: {
  line: CartLine;
  /** The quote for this line, once it has arrived. */
  quoted?: QuoteLine;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
}) {
  const { name, imageUrl, sizeLabel, optionNames } = line.snapshot;
  const details = [sizeLabel, ...optionNames].filter(Boolean).join(' · ');
  const problem = quoted?.problem ?? null;
  const savedPrice = line.snapshot.unitPriceCents;
  const price = quoted && !problem ? quoted.unitPriceCents : savedPrice;
  const priceChanged = price !== savedPrice;
  return (
    <li className={[styles.line, problem && styles.blocked].filter(Boolean).join(' ')}>
      <FoodImage src={imageUrl} alt="" hint={name} className={styles.image} sizes="88px" />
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
        {problem ? <p className={styles.problem}>{PROBLEM_TEXT[problem]}</p> : null}
        {priceChanged ? <p className={styles.changed}>Price changed since you added it</p> : null}
        <div className={styles.bottom}>
          <p className={styles.price}>
            {priceChanged ? (
              <>
                <s className={styles.oldPrice}>
                  <span className="visually-hidden">Was </span>
                  {formatCents(savedPrice)}
                </s>{' '}
                <span className={styles.newPrice}>
                  <span className="visually-hidden">now </span>
                  {formatCents(price)}
                </span>
              </>
            ) : (
              formatCents(price)
            )}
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
