/**
 * Catalog endpoints (SPEC §6). Routes only parse input, call the service and
 * shape the HTTP response; rules live in services/catalogService.ts.
 */
import {
  FilterQuery,
  type CategoriesResponse,
  type DishResponse,
  type RestaurantResponse,
  type RestaurantsResponse,
} from '@food/shared';
import { Hono } from 'hono';
import { z } from 'zod';
import type { CatalogService } from '../services/catalogService';
import { notFound, parseOrThrow } from '../http/errors';

const RestaurantsQuery = FilterQuery.extend({
  category: z.string().max(40).optional(),
  open: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
});

export function catalogRoutes(catalog: CatalogService) {
  return new Hono()
    .get('/categories', (c) => {
      const body: CategoriesResponse = { categories: catalog.listCategories() };
      return c.json(body);
    })

    .get('/restaurants', (c) => {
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
      const body: RestaurantResponse | null = catalog.getRestaurant(c.req.param('id'));
      if (!body) throw notFound('Restaurant');
      return c.json(body);
    })

    .get('/dishes/:id', (c) => {
      const dish = catalog.getDish(c.req.param('id'));
      if (!dish) throw notFound('Dish');
      const body: DishResponse = { dish };
      return c.json(body);
    });
}
