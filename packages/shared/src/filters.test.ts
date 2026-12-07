import { describe, expect, it } from 'vitest';
import {
  EMPTY_FILTERS,
  SearchQuery,
  countActiveFilters,
  readFilters,
  writeFilters,
} from './filters';

describe('filters in the URL', () => {
  it('round-trips through URLSearchParams', () => {
    const filters = {
      offers: ['delivery', 'offer'] as const,
      maxDeliveryMinutes: 20 as const,
      price: [2, 3] as const,
      minRating: 4,
    };
    const params = writeFilters(new URLSearchParams('q=burger'), {
      ...filters,
      offers: [...filters.offers],
      price: [...filters.price],
    });
    expect(params.toString()).toBe(
      'q=burger&offers=delivery%2Coffer&maxDeliveryMinutes=20&price=2%2C3&minRating=4',
    );
    expect(readFilters(params)).toEqual({
      ...filters,
      offers: ['delivery', 'offer'],
      price: [2, 3],
    });
  });

  it('removes keys for empty filters', () => {
    const params = writeFilters(new URLSearchParams('offers=pickup&q=x'), EMPTY_FILTERS);
    expect(params.toString()).toBe('q=x');
  });

  it('drops invalid values but keeps valid ones', () => {
    const filters = readFilters(
      new URLSearchParams('offers=delivery&maxDeliveryMinutes=17&minRating=9'),
    );
    expect(filters).toEqual({ ...EMPTY_FILTERS, offers: ['delivery'] });
  });

  it('counts active filters for the badge', () => {
    expect(countActiveFilters(EMPTY_FILTERS)).toBe(0);
    expect(
      countActiveFilters({
        offers: ['delivery', 'pickup'],
        maxDeliveryMinutes: 15,
        price: [1],
        minRating: null,
      }),
    ).toBe(4);
  });
});

describe('SearchQuery', () => {
  it('applies defaults and trims the query', () => {
    expect(SearchQuery.parse({ q: '  pizza ' })).toMatchObject({
      q: 'pizza',
      category: null,
      limit: 20,
    });
  });

  it('rejects unknown offers', () => {
    expect(SearchQuery.safeParse({ offers: 'teleport' }).success).toBe(false);
  });
});
