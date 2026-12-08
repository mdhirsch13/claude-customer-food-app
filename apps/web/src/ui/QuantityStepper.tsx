import { MinusIcon, PlusIcon } from './icons';
import styles from './QuantityStepper.module.css';

interface QuantityStepperProps {
  value: number;
  max: number;
  onChange: (value: number) => void;
  /** Names what is counted, e.g. "Margherita"; defaults to "quantity". */
  itemName?: string;
  /** 'large' on the dish panel, 'small' on a cart line. */
  size?: 'large' | 'small';
  /** Announce the new value from here. Off when the screen announces changes itself. */
  announce?: boolean;
}

/** Dark pill with − and + around the count, 1 to `max`, with 44px targets. */
export function QuantityStepper({
  value,
  max,
  onChange,
  itemName,
  size = 'large',
  announce = false,
}: QuantityStepperProps) {
  const iconSize = size === 'large' ? 16 : 14;
  return (
    <div
      className={[styles.stepper, styles[size]].join(' ')}
      role="group"
      aria-label={itemName ? `Quantity of ${itemName}` : 'Quantity'}
    >
      <button
        type="button"
        aria-label={itemName ? `Decrease ${itemName}` : 'Decrease quantity'}
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <MinusIcon size={iconSize} strokeWidth={2.4} />
      </button>
      {announce ? (
        <output className={styles.count} aria-live="polite" aria-label={`Quantity ${value}`}>
          {value}
        </output>
      ) : (
        <span className={styles.count}>{value}</span>
      )}
      <button
        type="button"
        aria-label={itemName ? `Increase ${itemName}` : 'Increase quantity'}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <PlusIcon size={iconSize} strokeWidth={2.4} />
      </button>
    </div>
  );
}
