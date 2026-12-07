/** TanStack Query hooks for the catalog (SPEC §7: this is all server state). */
import { CategoriesResponse, RestaurantsResponse } from '@food/shared';
import { earliestOpening } from '../lib/opening';
import { useQuery } from '@tanstack/react-query';
import { apiGet } from './client';

export const catalogKeys = {
  categories: ['categories'] as const,
  openRestaurants: ['restaurants', 'open'] as const,
  allRestaurants: ['restaurants', 'all'] as const,
};

export function useCategories() {
  return useQuery({
    queryKey: catalogKeys.categories,
    queryFn: ({ signal }) => apiGet('/categories', CategoriesResponse, signal),
    select: (data) => data.categories,
  });
}

export function useOpenRestaurants() {
  return useQuery({
    queryKey: catalogKeys.openRestaurants,
    queryFn: ({ signal }) => apiGet('/restaurants?open=true', RestaurantsResponse, signal),
    select: (data) => data.restaurants,
  });
}

/** When the first closed restaurant opens, e.g. "5:00 PM". Home asks only when nothing is open. */
export function useNextOpening() {
  return useQuery({
    queryKey: catalogKeys.allRestaurants,
    queryFn: ({ signal }) => apiGet('/restaurants', RestaurantsResponse, signal),
    select: (data) => earliestOpening(data.restaurants.map((r) => r.opensAt)),
  });
}
