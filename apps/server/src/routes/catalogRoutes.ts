/**
 * Catalog endpoints (SPEC §6). Routes only parse input, call the service and
 * shape the HTTP response; rules live in services/catalogService.ts.
 */
import {
  FilterQuery,
  SearchQuery,
  type CategoriesResponse,
  type DishResponse,
  type DishesResponse,
  type RestaurantResponse,
  type RestaurantsResponse,
  type SearchResponse,
  TypeaheadQuery,
  type TypeaheadResponse,
} from '@food/shared';
import { Hono, type Context } from 'hono';
import { z } from 'zod';
import { failCatalogIfAsked, type ForRequest } from '../http/demo';
import { parseOrThrow } from '../http/errors';
import { notFound } from '../services/errors';

const RestaurantsQuery = FilterQuery.extend({
  category: z.string().max(40).optional(),
  open: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
});

const PopularQuery = z.object({
  category: z.string().max(40).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

/** The catalog this request sees; Demo Mode's catalog_error makes every browse call fail. */
function catalogFor(scope: ForRequest, c: Context) {
  const { services, scenario } = scope(c);
  failCatalogIfAsked(scenario);
  return services.catalog;
}

export function catalogRoutes(scope: ForRequest) {
  return new Hono()
    .get('/categories', (c) => {
      const catalog = catalogFor(scope, c);
      const body: CategoriesResponse = { categories: catalog.listCategories() };
      return c.json(body);
    })

    .get('/restaurants', (c) => {
      const catalog = catalogFor(scope, c);
      const { category, open, ...filters } = parseOrThrow(RestaurantsQuery, c.req.query());
      const body: RestaurantsResponse = {
        restaurants: catalog.listRestaurants({
          categoryId: category ?? null,
          openOnly: open,
          filters,
        }),
      };
      return c.json(body);
    })

    .get('/restaurants/:id', (c) => {
      const catalog = catalogFor(scope, c);
      const body: RestaurantResponse | null = catalog.getRestaurant(c.req.param('id'));
      if (!body) throw notFound('Restaurant');
      return c.json(body);
    })

    .get('/dishes/:id', (c) => {
      const catalog = catalogFor(scope, c);
      const dish = catalog.getDish(c.req.param('id'));
      if (!dish) throw notFound('Dish');
      const body: DishResponse = { dish };
      return c.json(body);
    })

    .get('/popular-dishes', (c) => {
      const catalog = catalogFor(scope, c);
      const { category, limit } = parseOrThrow(PopularQuery, c.req.query());
      const body: DishesResponse = {
        dishes: catalog.listPopularDishes({ categoryId: category ?? null, limit }),
      };
      return c.json(body);
    })

    .get('/search', (c) => {
      const catalog = catalogFor(scope, c);
      const body: SearchResponse = catalog.search(parseOrThrow(SearchQuery, c.req.query()));
      return c.json(body);
    })

    .get('/typeahead', (c) => {
      const catalog = catalogFor(scope, c);
      const body: TypeaheadResponse = catalog.typeahead(
        parseOrThrow(TypeaheadQuery, c.req.query()),
      );
      return c.json(body);
    });
}
