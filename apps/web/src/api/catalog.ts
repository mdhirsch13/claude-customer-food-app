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
import { earliestOpening } from '../lib/opening';
import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query';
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
  allRestaurants: ['restaurants', 'all'] as const,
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

/** When the first closed restaurant opens, e.g. "5:00 PM". Home asks only when nothing is open. */
export function useNextOpening() {
  return useQuery({
    queryKey: catalogKeys.allRestaurants,
    queryFn: ({ signal }) => apiGet('/restaurants', RestaurantsResponse, signal),
    select: (data) => earliestOpening(data.restaurants.map((r) => r.opensAt)),
  });
}

export function useRestaurant(id: string) {
  return useQuery({
    queryKey: catalogKeys.restaurant(id),
    queryFn: ({ signal }) =>
      apiGet(`/restaurants/${encodeURIComponent(id)}`, RestaurantResponse, signal),
  });
}

/** Shared by the dish screen and quick add, so one fetch serves both. */
export function dishQuery(id: string) {
  return queryOptions({
    queryKey: catalogKeys.dish(id),
    queryFn: ({ signal }) => apiGet(`/dishes/${encodeURIComponent(id)}`, DishResponse, signal),
  });
}

export function useDish(id: string) {
  return useQuery({ ...dishQuery(id), select: (data) => data.dish });
}

export function usePopularDishes(limit: number) {
  return useQuery({
    queryKey: catalogKeys.popularDishes(limit),
    queryFn: ({ signal }) => apiGet(`/popular-dishes?limit=${limit}`, DishesResponse, signal),
    select: (data) => data.dishes,
  });
}

/** Keeps showing the previous results while new ones load, so grids don't flash. */
export function useSearch(params: SearchParams) {
  return useQuery({
    queryKey: catalogKeys.search(params),
    queryFn: ({ signal }) => apiGet(`/search?${searchQueryString(params)}`, SearchResponse, signal),
    placeholderData: keepPreviousData,
  });
}
