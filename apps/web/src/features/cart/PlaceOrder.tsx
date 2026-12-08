import {
  formatCents,
  type Fulfillment,
  type PlaceOrderRequest,
  type QuoteRequest,
} from '@food/shared';
import { useEffect } from 'react';
import type { CartQuote } from '../../api/cart';
import { useSelectedAddress } from '../../lib/addresses';
import { Button } from '../../ui/Button';
import { usePlaceOrder } from './usePlaceOrder';
import styles from './PlaceOrder.module.css';

interface PlaceOrderProps {
  /** The cart as the server would price it now, or null when it is empty. */
  request: QuoteRequest | null;
  fulfillment: Fulfillment;
  quote: CartQuote | undefined;
  /** True while the cart changed and a newer quote is on its way. */
  updating: boolean;
  /** Asks for a fresh quote, after the server refused the order. */
  onRefused: () => void;
}

/**
 * The Place order button, with the total it will charge (SPEC §1). It works
 * only on a fresh quote for this exact cart that says the cart can be ordered.
 */
export function PlaceOrder({ request, fulfillment, quote, updating, onRefused }: PlaceOrderProps) {
  const { address } = useSelectedAddress();
  const { submit, isPending, failure, reset } = usePlaceOrder({ onRefused });
  // A failure is about the cart it was sent with: once the customer changes the
  // cart or fulfillment, it no longer applies. A refreshed quote alone keeps it,
  // so the "Prices changed" note stays beside the new total.
  const cartKey = JSON.stringify(request);
  useEffect(() => reset(), [cartKey, reset]);
  const ready =
    request !== null &&
    quote !== undefined &&
    !updating &&
    quote.fulfillment === fulfillment &&
    quote.canPlaceOrder;

  function onClick() {
    if (!ready || !request || !quote) return;
    const body: PlaceOrderRequest = {
      ...request,
      addressLabel: fulfillment === 'delivery' ? address.label : null,
      expectedTotalCents: quote.totalCents,
    };
    submit(body);
  }

  return (
    <div className={styles.bar}>
      {failure ? (
        <div className={styles.failure} role="alert">
          <p>{failure.message}</p>
          {failure.retry && !failure.unsure ? (
            <Button variant="secondary" onClick={onClick} disabled={!ready || isPending}>
              {failure.retry}
            </Button>
          ) : null}
        </div>
      ) : null}
      <Button block onClick={onClick} disabled={!ready || isPending} aria-busy={isPending}>
        {isPending ? (
          <>
            <span className={styles.spinner} aria-hidden="true" />
            Placing order…
          </>
        ) : failure?.unsure ? (
          // "Place order" here would read as a second order; this resends the same one.
          failure.retry
        ) : quote && ready ? (
          `Place order · ${formatCents(quote.totalCents)}`
        ) : (
          'Place order'
        )}
      </Button>
    </div>
  );
}
