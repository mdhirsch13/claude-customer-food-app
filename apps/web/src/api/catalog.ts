/** TanStack Query hooks for the catalog (SPEC §7: this is all server state). */
import { CategoriesResponse, RestaurantsResponse } from '@food/shared';
import { useQuery } from '@tanstack/react-query';
import { apiGet } from './client';

export const catalogKeys = {
  categories: ['categories'] as const,
  openRestaurants: ['restaurants', 'open'] as const,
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
