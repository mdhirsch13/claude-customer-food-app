import type { Fulfillment, QuoteResponse } from '@food/shared';
import { useRef, useState } from 'react';
import { useSelectedAddress } from '../../lib/addresses';
import { RadioGroup } from '../../ui/RadioGroup';
import { AddressSheet } from '../address/AddressSheet';
import styles from './CheckoutOptions.module.css';

const LABELS: Record<Fulfillment, string> = { delivery: 'Delivery', pickup: 'Pick up' };

/**
 * Delivery or pickup, where it goes, and how it's paid (SPEC §1). An option
 * the restaurant doesn't offer is shown, but can't be chosen.
 */
export function CheckoutOptions({
  fulfillment,
  onFulfillmentChange,
  restaurant,
  restaurantName,
  notice,
}: {
  fulfillment: Fulfillment;
  onFulfillmentChange: (fulfillment: Fulfillment) => void;
  /** From the quote; until it arrives, both options are offered. */
  restaurant: QuoteResponse['restaurant'] | undefined;
  restaurantName: string;
  /** Why the choice was switched for the customer, if it was. */
  notice?: string | null;
}) {
  const { address } = useSelectedAddress();
  const [addressOpen, setAddressOpen] = useState(false);
  const changeButtonRef = useRef<HTMLButtonElement>(null);
  const offered: Record<Fulfillment, boolean> = {
    delivery: restaurant?.offersDelivery ?? true,
    pickup: restaurant?.offersPickup ?? true,
  };

  return (
    <section className={styles.options} aria-labelledby="checkout-options-heading">
      <h2 id="checkout-options-heading" className="visually-hidden">
        Delivery and payment
      </h2>
      <RadioGroup
        aria-label="How to get your order"
        className={styles.segmented}
        onValueChange={(value) => onFulfillmentChange(value as Fulfillment)}
      >
        {(['delivery', 'pickup'] as const).map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={fulfillment === option}
            data-value={option}
            disabled={!offered[option]}
            className={styles.segment}
            onClick={() => onFulfillmentChange(option)}
          >
            {LABELS[option]}
            {offered[option] ? null : <span className={styles.notOffered}>Not offered</span>}
          </button>
        ))}
      </RadioGroup>
      {notice ? <p className={styles.notice}>{notice}</p> : null}

      <div className={styles.row}>
        {fulfillment === 'delivery' ? (
          <>
            <div className={styles.rowText}>
              <span className={styles.rowLabel}>Deliver to</span>
              <span className={styles.rowValue}>{address.label}</span>
              <span className={styles.rowDetail}>{address.detail}</span>
            </div>
            <button
              ref={changeButtonRef}
              type="button"
              className={styles.change}
              onClick={() => setAddressOpen(true)}
            >
              Change<span className="visually-hidden"> delivery address</span>
            </button>
          </>
        ) : (
          <div className={styles.rowText}>
            <span className={styles.rowLabel}>Pick up from</span>
            <span className={styles.rowValue}>{restaurantName}</span>
          </div>
        )}
      </div>

      <div className={styles.row}>
        <div className={styles.rowText}>
          <span className={styles.rowLabel}>Payment</span>
          <span className={styles.rowValue}>
            {fulfillment === 'delivery' ? 'Pay on delivery' : 'Pay when you pick up'}
          </span>
        </div>
      </div>

      <AddressSheet
        open={addressOpen}
        onOpenChange={setAddressOpen}
        returnFocusRef={changeButtonRef}
      />
    </section>
  );
}
