/** TanStack Query hooks for the catalog (SPEC §7: this is all server state). */
import {
  CategoriesResponse,
  DishResponse,
  DishesResponse,
  RestaurantResponse,
  RestaurantsResponse,
  SearchResponse,
  writeFilters,
  type RestaurantFilters,
} from '@food/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiGet } from './client';

export interface SearchParams {
  q: string | null;
  category: string | null;
  filters: RestaurantFilters;
  limit?: number;
}

function searchQueryString({ q, category, filters, limit }: SearchParams): string {
  const params = writeFilters(new URLSearchParams(), filters);
  if (q) params.set('q', q);
  if (category) params.set('category', category);
  if (limit) params.set('limit', String(limit));
  params.sort();
  return params.toString();
}

export const catalogKeys = {
  categories: ['categories'] as const,
  openRestaurants: ['restaurants', 'open'] as const,
  restaurant: (id: string) => ['restaurant', id] as const,
  dish: (id: string) => ['dish', id] as const,
  popularDishes: (limit: number) => ['popular-dishes', limit] as const,
  search: (params: SearchParams) => ['search', searchQueryString(params)] as const,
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

export function useRestaurant(id: string) {
  return useQuery({
    queryKey: catalogKeys.restaurant(id),
    queryFn: ({ signal }) =>
      apiGet(`/restaurants/${encodeURIComponent(id)}`, RestaurantResponse, signal),
  });
}

export function useDish(id: string) {
  return useQuery({
    queryKey: catalogKeys.dish(id),
    queryFn: ({ signal }) => apiGet(`/dishes/${encodeURIComponent(id)}`, DishResponse, signal),
    select: (data) => data.dish,
  });
}

export function usePopularDishes(limit = 6) {
  return useQuery({
    queryKey: catalogKeys.popularDishes(limit),
    queryFn: ({ signal }) => apiGet(`/popular-dishes?limit=${limit}`, DishesResponse, signal),
    select: (data) => data.dishes,
  });
}

/** Keeps showing the previous results while new ones load, so grids don't flash. */
export function useSearch(params: SearchParams, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: catalogKeys.search(params),
    queryFn: ({ signal }) => apiGet(`/search?${searchQueryString(params)}`, SearchResponse, signal),
    placeholderData: keepPreviousData,
    enabled: options.enabled ?? true,
  });
}
