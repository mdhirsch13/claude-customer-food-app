import type { OfferKey, RestaurantFilters } from '@food/shared';

const OFFER_TEXT: Record<OfferKey, string> = {
  delivery: 'Delivery',
  pickup: 'Pick up',
  offer: 'Offer',
  online_payment: 'Online payment',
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
    label: OFFER_TEXT[offer],
    remove: (f) => ({ ...f, offers: f.offers.filter((o) => o !== offer) }),
  }));
  if (filters.maxDeliveryMinutes !== null) {
    labels.push({
      key: 'time',
      label: `≤ ${filters.maxDeliveryMinutes} min`,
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
