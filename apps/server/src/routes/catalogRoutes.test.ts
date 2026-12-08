import {
  ApiErrorBody,
  CategoriesResponse,
  DishResponse,
  DishesResponse,
  RestaurantResponse,
  RestaurantsResponse,
  SearchResponse,
  TypeaheadResponse,
} from '@food/shared';
import { beforeAll, describe, expect, it } from 'vitest';
import type { z } from 'zod';
import { createApp } from '../app';
import { openDatabase } from '../db/connection';
import { seedDatabase } from '../seed/seed';

let app: ReturnType<typeof createApp>;

beforeAll(() => {
  const db = openDatabase(':memory:');
  seedDatabase(db);
  app = createApp(db);
});

/** Calls the API and validates the body against the shared contract. */
async function get<T extends z.ZodType>(
  path: string,
  schema: T,
  status = 200,
): Promise<z.infer<T>> {
  const res = await app.request(`/api${path}`);
  expect(res.status).toBe(status);
  return schema.parse(await res.json());
}

describe('GET /api/categories', () => {
  it('lists categories in display order', async () => {
    const { categories } = await get('/categories', CategoriesResponse);
    expect(categories.map((c) => c.id).slice(0, 3)).toEqual(['burger', 'pizza', 'hot-dog']);
  });
});

describe('GET /api/restaurants', () => {
  it('can list only open restaurants', async () => {
    const { restaurants } = await get('/restaurants?open=true', RestaurantsResponse);
    expect(restaurants.length).toBeGreaterThan(5);
    expect(restaurants.every((r) => r.isOpen)).toBe(true);
  });

  it('puts closed restaurants last with their opening time', async () => {
    const { restaurants } = await get('/restaurants', RestaurantsResponse);
    const last = restaurants.at(-1)!;
    expect(last).toMatchObject({ id: 'green-fork', isOpen: false, opensAt: '5:00 PM' });
  });

  it('filters by category, offers, delivery time, price and rating together', async () => {
    const { restaurants } = await get(
      '/restaurants?category=burger&offers=delivery,offer&maxDeliveryMinutes=20&price=2&minRating=4',
      RestaurantsResponse,
    );
    expect(restaurants.map((r) => r.id)).toEqual(['rose-garden']);
  });

  it('rejects invalid filter values with a 422', async () => {
    const body = await get('/restaurants?maxDeliveryMinutes=17', ApiErrorBody, 422);
    expect(body.error.code).toBe('VALIDATION');
  });
});

describe('GET /api/restaurants/:id', () => {
  it('returns the restaurant with a carousel and menu sections in category order', async () => {
    const { restaurant, menu } = await get('/restaurants/burger-bistro', RestaurantResponse);
    expect(restaurant.images.length).toBeGreaterThan(1);
    expect(restaurant.offers.delivery).toBe(true);
    expect(menu.map((s) => s.category.name)).toEqual(['Burger', 'Pizza', 'Sandwich', 'Drinks']);
  });

  it('returns 404 for an unknown restaurant', async () => {
    const body = await get('/restaurants/nope', ApiErrorBody, 404);
    expect(body.error.code).toBe('NOT_FOUND');
  });
});

describe('GET /api/dishes/:id', () => {
  it('returns sizes with "from" pricing for pizzas (D5)', async () => {
    const { dish } = await get('/dishes/pansi-restaurant--margherita-pizza', DishResponse);
    expect(dish.sizes.map((s) => s.label)).toEqual(['10″', '14″', '16″']);
    expect(dish.fromPrice).toBe(true);
    expect(dish.minPriceCents).toBe(Math.min(...dish.sizes.map((s) => s.priceCents)));
    expect(dish.priceCents).toBe(dish.sizes.find((s) => s.isDefault)!.priceCents);
  });

  it('has no sizes for burgers, but option groups and allergens', async () => {
    const { dish } = await get('/dishes/burger-bistro--rockin-burger', DishResponse);
    expect(dish.sizes).toEqual([]);
    expect(dish.defaultSizeId).toBeNull();
    expect(dish.optionGroups.map((g) => g.name)).toEqual(['Doneness', 'Extras']);
    expect(dish.ingredients.find((i) => i.id === 'milk')?.isAllergen).toBe(true);
    expect(dish.canQuickAdd).toBe(true);
  });

  it('marks dishes with a required choice and no default as not quick-addable (D4)', async () => {
    const { dish } = await get('/dishes/rose-garden--buffalo-wings', DishResponse);
    expect(dish.canQuickAdd).toBe(false);
  });

  it('reports sold-out dishes', async () => {
    const { dish } = await get('/dishes/rose-garden--veggie-burger', DishResponse);
    expect(dish.isSoldOut).toBe(true);
  });
});

describe('GET /api/popular-dishes', () => {
  it('returns only available popular dishes', async () => {
    const { dishes } = await get('/popular-dishes?limit=50', DishesResponse);
    expect(dishes.length).toBeGreaterThan(5);
    expect(dishes.every((d) => !d.isSoldOut)).toBe(true);
  });
});

describe('GET /api/search', () => {
  it('finds restaurants and dishes by text', async () => {
    const { restaurants, dishes } = await get('/search?q=burger', SearchResponse);
    expect(restaurants.some((r) => r.id === 'burger-bistro')).toBe(true);
    expect(dishes.length).toBeGreaterThan(0);
  });

  it('treats LIKE wildcards literally', async () => {
    const body = await get('/search?q=%25', SearchResponse);
    expect(body.restaurants).toEqual([]);
    expect(body.dishes).toEqual([]);
  });

  it('applies restaurant filters to the dishes as well', async () => {
    const { restaurants, dishes } = await get('/search?category=burger&price=3', SearchResponse);
    const ids = new Set(restaurants.map((r) => r.id));
    expect(ids).toEqual(new Set(['kaji-firm-kitchen']));
    expect(dishes.every((d) => ids.has(d.restaurant.id))).toBe(true);
  });

  it('reports how many results exist without filters, for the empty state', async () => {
    const body = await get('/search?q=pizza&maxDeliveryMinutes=15&minRating=5', SearchResponse);
    expect(body.restaurants).toEqual([]);
    expect(body.dishes).toEqual([]);
    expect(body.totalWithoutFilters).toBeGreaterThan(0);
  });
  it('counts every result without filters, not just one page of them', async () => {
    const all = await get('/search?q=a&limit=50', SearchResponse);
    const page = await get('/search?q=a&limit=5&minRating=5', SearchResponse);
    expect(page.totalWithoutFilters).toBe(all.totalWithoutFilters);
    expect(page.totalWithoutFilters).toBeGreaterThan(10);
  });
});

describe('GET /api/typeahead', () => {
  it('completes a single letter to a category first, as in the Search mock', async () => {
    const { suggestions } = await get('/typeahead?q=b', TypeaheadResponse);
    expect(suggestions[0]).toEqual({ text: 'Burger', kind: 'category' });
  });

  it('only offers names that start with the text, ignoring case, each once', async () => {
    const { suggestions } = await get('/typeahead?q=BuR&limit=10', TypeaheadResponse);
    expect(suggestions.length).toBeGreaterThan(1);
    expect(suggestions.every((s) => s.text.toLowerCase().startsWith('bur'))).toBe(true);
    const names = suggestions.map((s) => s.text.toLowerCase());
    expect(new Set(names).size).toBe(names.length);
  });

  it('ranks categories, then restaurants, then dishes', async () => {
    const { suggestions } = await get('/typeahead?q=p&limit=10', TypeaheadResponse);
    const rank = { category: 0, restaurant: 1, dish: 2 };
    const ranks = suggestions.map((s) => rank[s.kind]);
    expect(ranks).toEqual([...ranks].sort());
    expect(new Set(ranks).size).toBeGreaterThan(1);
  });

  it('puts a name equal to the text first, so the client sees it is whole', async () => {
    const { suggestions } = await get('/typeahead?q=seattle%20dog&limit=1', TypeaheadResponse);
    expect(suggestions).toEqual([{ text: 'Seattle Dog', kind: 'dish' }]);
    const pizza = await get('/typeahead?q=PIZZA&limit=1', TypeaheadResponse);
    expect(pizza.suggestions[0]?.text).toBe('Pizza');
  });

  it('honours the limit and treats LIKE wildcards literally', async () => {
    expect((await get('/typeahead?q=s&limit=2', TypeaheadResponse)).suggestions).toHaveLength(2);
    expect((await get('/typeahead?q=%25', TypeaheadResponse)).suggestions).toEqual([]);
    expect((await get('/typeahead?q=_', TypeaheadResponse)).suggestions).toEqual([]);
  });

  it('refuses an empty query', async () => {
    const body = await get('/typeahead?q=%20', ApiErrorBody, 422);
    expect(body.error.code).toBe('VALIDATION');
  });
});

describe('unknown endpoints', () => {
  it('return the standard error shape', async () => {
    const body = await get('/nope', ApiErrorBody, 404);
    expect(body.error.code).toBe('NOT_FOUND');
  });
});

describe('photos that are not installed yet (D10)', () => {
  it('are reported as null so clients skip the request', async () => {
    const db = openDatabase(':memory:');
    seedDatabase(db);
    const noPhotos = createApp(db, { photoUrl: () => null });
    const res = await noPhotos.request('/api/restaurants/rose-garden');
    const { restaurant, menu } = RestaurantResponse.parse(await res.json());
    expect(restaurant.image.url).toBeNull();
    expect(restaurant.images.every((img) => img.url === null)).toBe(true);
    expect(menu[0]!.dishes[0]!.image.url).toBeNull();
  });
});
