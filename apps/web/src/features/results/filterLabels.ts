import type { DeliveryTimeOption, OfferKey, RestaurantFilters } from '@food/shared';

/**
 * Filter wording, in one place for the Filters dialog and the active-filter
 * chips. `option` is the dialog's label (as in the mock); `chip` is the
 * shorter text under the header.
 */
export const OFFER_LABELS: Record<OfferKey, { option: string; chip: string }> = {
  delivery: { option: 'Delivery', chip: 'Delivery' },
  pickup: { option: 'Pick up', chip: 'Pick up' },
  offer: { option: 'Offer', chip: 'Offer' },
  online_payment: { option: 'Online payment available', chip: 'Online payment' },
};

/** The mock's "10-15 min" is the ≤ 15 option. */
export const DELIVERY_TIME_LABELS: Record<DeliveryTimeOption, { option: string; chip: string }> = {
  15: { option: '10-15 min', chip: '≤ 15 min' },
  20: { option: '20 min', chip: '≤ 20 min' },
  30: { option: '30 min', chip: '≤ 30 min' },
};

export interface FilterLabel {
  key: string;
  label: string;
  remove: (filters: RestaurantFilters) => RestaurantFilters;
}

/** Turns active filters into removable chips shown under the header (SPEC §1). */
export function activeFilterLabels(filters: RestaurantFilters): FilterLabel[] {
  const labels: FilterLabel[] = filters.offers.map((offer) => ({
    key: `offer-${offer}`,
    label: OFFER_LABELS[offer].chip,
    remove: (f) => ({ ...f, offers: f.offers.filter((o) => o !== offer) }),
  }));
  if (filters.maxDeliveryMinutes !== null) {
    labels.push({
      key: 'time',
      label: DELIVERY_TIME_LABELS[filters.maxDeliveryMinutes].chip,
      remove: (f) => ({ ...f, maxDeliveryMinutes: null }),
    });
  }
  for (const level of filters.price) {
    labels.push({
      key: `price-${level}`,
      label: '$'.repeat(level),
      remove: (f) => ({ ...f, price: f.price.filter((p) => p !== level) }),
    });
  }
  if (filters.minRating !== null) {
    labels.push({
      key: 'rating',
      label: filters.minRating === 5 ? '5★' : `${filters.minRating}★ & up`,
      remove: (f) => ({ ...f, minRating: null }),
    });
  }
  return labels;
}
