import { formatCents, type Fulfillment, type QuoteResponse } from '@food/shared';
import { Button } from '../../ui/Button';
import { LoadingRegion, Skeleton } from '../../ui/Skeleton';
import styles from './CartTotals.module.css';

interface CartTotalsProps {
  quote: QuoteResponse | undefined;
  /** Pickup has no delivery fee row. */
  fulfillment: Fulfillment;
  /** True while a newer quote is on its way; the last one stays, dimmed. */
  updating: boolean;
  failed: boolean;
  onRetry: () => void;
}

/**
 * Subtotal, delivery fee and total, from the server's quote only: the prices
 * saved in the cart are never used for a total (SPEC §1).
 */
export function CartTotals({ quote, fulfillment, updating, failed, onRetry }: CartTotalsProps) {
  if (!quote && failed) {
    return (
      <div className={styles.failed} role="alert">
        <p className={styles.failedTitle}>Couldn't confirm prices</p>
        <p>Check your connection and try again.</p>
        <Button variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      </div>
    );
  }
  if (!quote) {
    return (
      <LoadingRegion label="Confirming prices">
        <div className={styles.totals}>
          <Skeleton style={{ height: 18, width: '60%' }} />
          <Skeleton style={{ height: 18, width: '45%' }} />
          <Skeleton style={{ height: 24, width: '70%' }} />
        </div>
      </LoadingRegion>
    );
  }
  return (
    <dl className={styles.totals} aria-busy={updating} data-updating={updating || undefined}>
      <div className={styles.row}>
        <dt>Subtotal</dt>
        <dd>{formatCents(quote.subtotalCents)}</dd>
      </div>
      {fulfillment === 'delivery' ? (
        <div className={styles.row}>
          <dt>Delivery fee</dt>
          <dd>{quote.deliveryFeeCents === 0 ? 'Free' : formatCents(quote.deliveryFeeCents)}</dd>
        </div>
      ) : null}
      <div className={[styles.row, styles.total].join(' ')}>
        <dt>Total</dt>
        <dd>{formatCents(quote.totalCents)}</dd>
      </div>
    </dl>
  );
}
