import {
  DELIVERY_TIME_OPTIONS,
  EMPTY_FILTERS,
  countActiveFilters,
  type DeliveryTimeOption,
  type OfferKey,
  type PriceLevel,
  type RestaurantFilters,
} from '@food/shared';
import { useState } from 'react';
import { Button } from '../../ui/Button';
import { Chip } from '../../ui/Chip';
import { Dialog } from '../../ui/Dialog';
import { StarIcon } from '../../ui/icons';
import { RadioGroup } from '../../ui/RadioGroup';
import styles from './FiltersDialog.module.css';

const OFFER_LABELS: Record<OfferKey, string> = {
  delivery: 'Delivery',
  pickup: 'Pick up',
  offer: 'Offer',
  online_payment: 'Online payment available',
};

const DELIVERY_LABELS: Record<number, string> = { 15: '10-15 min', 20: '20 min', 30: '30 min' };

interface FiltersDialogProps {
  open: boolean;
  initial: RestaurantFilters;
  onApply: (filters: RestaurantFilters) => void;
  onClose: () => void;
}

/**
 * "Filter your search" (Step 6). Edits a draft; nothing changes until
 * FILTER is pressed, and ✕ discards the draft (SPEC §1 "Filter semantics").
 */
export function FiltersDialog({ open, initial, onApply, onClose }: FiltersDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => !next && onClose()}
      title="Filter your search"
      variant="center"
    >
      {/* Remount on each open so the draft starts from the applied filters. */}
      {open ? <FiltersForm initial={initial} onApply={onApply} /> : null}
    </Dialog>
  );
}

function toggle<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

function FiltersForm({ initial, onApply }: Pick<FiltersDialogProps, 'initial' | 'onApply'>) {
  const [draft, setDraft] = useState(initial);
  const update = (patch: Partial<RestaurantFilters>) => setDraft((d) => ({ ...d, ...patch }));

  return (
    <form
      className={styles.form}
      onSubmit={(e) => {
        e.preventDefault();
        onApply(draft);
      }}
    >
      <fieldset className={styles.group}>
        <legend className={styles.legend}>Offers</legend>
        <div className={styles.chips}>
          {(Object.keys(OFFER_LABELS) as OfferKey[]).map((key) => (
            <Chip
              key={key}
              selected={draft.offers.includes(key)}
              onClick={() => update({ offers: toggle(draft.offers, key) })}
            >
              {OFFER_LABELS[key]}
            </Chip>
          ))}
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <legend className={styles.legend}>Delivery time</legend>
        <RadioGroup
          className={styles.chips}
          aria-label="Maximum delivery time"
          onValueChange={(value) =>
            update({ maxDeliveryMinutes: Number(value) as DeliveryTimeOption })
          }
        >
          {DELIVERY_TIME_OPTIONS.map((minutes) => {
            const selected = draft.maxDeliveryMinutes === minutes;
            return (
              <Chip
                key={minutes}
                mode="radio"
                data-value={minutes}
                selected={selected}
                // Tap the selected option again to clear it.
                onClick={() => update({ maxDeliveryMinutes: selected ? null : minutes })}
              >
                {DELIVERY_LABELS[minutes]}
              </Chip>
            );
          })}
        </RadioGroup>
      </fieldset>

      <fieldset className={styles.group}>
        <legend className={styles.legend}>Pricing</legend>
        <div className={styles.chips}>
          {([1, 2, 3] as PriceLevel[]).map((level) => (
            <Chip
              key={level}
              className={styles.round}
              selected={draft.price.includes(level)}
              aria-label={`${'$'.repeat(level)}, ${['inexpensive', 'moderate', 'expensive'][level - 1]}`}
              onClick={() => update({ price: toggle(draft.price, level) })}
            >
              {'$'.repeat(level)}
            </Chip>
          ))}
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <legend className={styles.legend}>Rating</legend>
        <RadioGroup
          className={styles.stars}
          aria-label="Minimum rating"
          onValueChange={(value) => update({ minRating: Number(value) })}
        >
          {[1, 2, 3, 4, 5].map((stars) => {
            const filled = draft.minRating !== null && stars <= draft.minRating;
            return (
              <button
                key={stars}
                type="button"
                role="radio"
                aria-checked={draft.minRating === stars}
                data-value={stars}
                aria-label={stars === 5 ? '5 stars' : `${stars} stars and up`}
                className={[styles.star, filled && styles.starFilled].filter(Boolean).join(' ')}
                onClick={() => update({ minRating: draft.minRating === stars ? null : stars })}
              >
                <StarIcon filled={filled} size={18} />
              </button>
            );
          })}
        </RadioGroup>
      </fieldset>

      <div className={styles.footer}>
        <Button type="submit" block>
          Filter
        </Button>
        <Button
          variant="text"
          disabled={countActiveFilters(draft) === 0}
          onClick={() => setDraft(EMPTY_FILTERS)}
        >
          Reset all
        </Button>
      </div>
    </form>
  );
}
