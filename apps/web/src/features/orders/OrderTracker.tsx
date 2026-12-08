import type { Order } from '@food/shared';
import { formatTime } from '../../lib/time';
import { CheckIcon } from '../../ui/icons';
import { STEP_LABELS } from './orderStatusText';
import styles from './OrderTracker.module.css';

/** The steps of the order, done ones ticked, with the time each was reached. */
export function OrderTracker({ order }: { order: Order }) {
  const current = order.timeline.findLastIndex((step) => step.done);
  return (
    <ol className={styles.tracker} aria-label="Order progress">
      {order.timeline.map((step, index) => (
        <li
          key={step.status}
          className={styles.step}
          data-done={step.done || undefined}
          data-cancelled={step.status === 'cancelled' || undefined}
          aria-current={index === current ? 'step' : undefined}
        >
          <span className={styles.dot} aria-hidden="true">
            {step.done ? <CheckIcon size={14} /> : null}
          </span>
          <span className={styles.label}>{STEP_LABELS[step.status]}</span>
          <span className={styles.time}>
            {step.at ? formatTime(step.at) : <span className="visually-hidden">Not yet</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}
