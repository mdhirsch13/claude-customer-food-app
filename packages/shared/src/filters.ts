/**
 * Restaurant filters (SPEC §1 "Filter semantics"). The same functions turn
 * filters into a query string on the client and back into a typed object on
 * the server, so the URL format is defined in exactly one place.
 */
import { z } from 'zod';
import { PriceLevel } from './catalog';

export const OFFER_KEYS = ['delivery', 'pickup', 'offer', 'online_payment'] as const;
export type OfferKey = (typeof OFFER_KEYS)[number];

export const DELIVERY_TIME_OPTIONS = [15, 20, 30] as const;
export type DeliveryTimeOption = (typeof DELIVERY_TIME_OPTIONS)[number];

export interface RestaurantFilters {
  /** All selected offers must apply (AND). */
  offers: OfferKey[];
  /** Restaurant's maximum delivery time must be at or under this. */
  maxDeliveryMinutes: DeliveryTimeOption | null;
  /** Any of the selected price levels (OR). Empty means any. */
  price: PriceLevel[];
  /** "N stars & up". */
  minRating: number | null;
}

export const EMPTY_FILTERS: RestaurantFilters = {
  offers: [],
  maxDeliveryMinutes: null,
  price: [],
  minRating: null,
};

/** "a,b,c" -> ["a", "b", "c"]; a missing value means an empty list. */
const csvList = z
  .string()
  .optional()
  .transform((value) => (value ? value.split(',').filter(Boolean) : []));

const unique = <T>(list: T[]) => [...new Set(list)];

/** Query-string schema shared by GET /api/search and GET /api/restaurants. */
export const FilterQuery = z.object({
  offers: csvList.pipe(z.array(z.enum(OFFER_KEYS))).transform(unique),
  maxDeliveryMinutes: z.coerce
    .number()
    .pipe(z.union(DELIVERY_TIME_OPTIONS.map((n) => z.literal(n))))
    .optional()
    .transform((v) => v ?? null),
  price: csvList
    .transform((list) => list.map(Number))
    .pipe(z.array(PriceLevel))
    .transform((list) => unique(list).sort()),
  minRating: z.coerce
    .number()
    .int()
    .min(1)
    .max(5)
    .optional()
    .transform((v) => v ?? null),
});

export const SearchQuery = FilterQuery.extend({
  q: z
    .string()
    .trim()
    .max(80)
    .optional()
    .transform((v) => v || null),
  category: z
    .string()
    .max(40)
    .optional()
    .transform((v) => v || null),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});
export type SearchQuery = z.infer<typeof SearchQuery>;

export function countActiveFilters(filters: RestaurantFilters): number {
  return (
    filters.offers.length +
    filters.price.length +
    (filters.maxDeliveryMinutes === null ? 0 : 1) +
    (filters.minRating === null ? 0 : 1)
  );
}

/** Writes filters into URL params, removing keys for empty filters. */
export function writeFilters(params: URLSearchParams, filters: RestaurantFilters): URLSearchParams {
  const next = new URLSearchParams(params);
  const set = (key: string, value: string | null) =>
    value ? next.set(key, value) : next.delete(key);
  set('offers', filters.offers.join(','));
  set('maxDeliveryMinutes', filters.maxDeliveryMinutes?.toString() ?? null);
  set('price', filters.price.join(','));
  set('minRating', filters.minRating?.toString() ?? null);
  return next;
}

/** Reads filters from URL params. Invalid values are dropped rather than throwing. */
export function readFilters(params: URLSearchParams): RestaurantFilters {
  const raw = Object.fromEntries(
    ['offers', 'maxDeliveryMinutes', 'price', 'minRating'].map((k) => [
      k,
      params.get(k) ?? undefined,
    ]),
  );
  const parsed = FilterQuery.safeParse(raw);
  if (parsed.success) return parsed.data;
  // Fall back field by field so one bad value doesn't wipe the others.
  const result = { ...EMPTY_FILTERS };
  for (const key of Object.keys(EMPTY_FILTERS) as (keyof RestaurantFilters)[]) {
    const field = FilterQuery.shape[key].safeParse(raw[key]);
    if (field.success) Object.assign(result, { [key]: field.data });
  }
  return result;
}
