import type { Order } from '@food/shared';
import { formatTime } from '../../lib/time';
import { CheckIcon } from '../../ui/icons';
import { STEP_LABELS } from './orderStatusText';
import styles from './OrderTracker.module.css';

/**
 * The steps of the order, done ones ticked, with the time each was reached.
 * While the order is active, the next step is underway (D13): its circle
 * pulses and the line toward it fills, so the wait between steps reads as
 * work happening. Reduced motion keeps a still highlighted ring.
 */
export function OrderTracker({ order }: { order: Order }) {
  const current = order.timeline.findLastIndex((step) => step.done);
  const underway = order.isActive ? current + 1 : -1;
  return (
    <ol className={styles.tracker} aria-label="Order progress">
      {order.timeline.map((step, index) => (
        <li
          key={step.status}
          className={styles.step}
          data-done={step.done || undefined}
          data-underway={index === underway || undefined}
          data-leads-on={index === underway - 1 || undefined}
          data-cancelled={step.status === 'cancelled' || undefined}
          aria-current={index === current ? 'step' : undefined}
        >
          <span className={styles.dot} aria-hidden="true">
            {step.done ? <CheckIcon size={14} /> : null}
          </span>
          <span className={styles.label}>{STEP_LABELS[step.status]}</span>
          <span className={styles.time}>
            {step.at ? (
              formatTime(step.at)
            ) : (
              <span className="visually-hidden">
                {index === underway ? 'In progress' : 'Not yet'}
              </span>
            )}
          </span>
        </li>
      ))}
    </ol>
  );
}
