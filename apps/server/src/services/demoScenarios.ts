/**
 * Demo Mode scenarios (SPEC §8.1). Each one overlays what the catalog looks
 * like for a single request, by wrapping the repository the services read
 * from. Nothing is written, so one tester's scenario never reaches another's
 * session and there is nothing to clean up. Services don't know about it.
 */
import type { QuoteItem, ServerScenario } from '@food/shared';
import type {
  CatalogRepository,
  DishRow,
  OptionRow,
  RestaurantRow,
} from '../db/repositories/catalogRepository';

/** When a closed restaurant says it opens again. */
const DEMO_OPENS_AT = '5:00 PM';

/** Prices go up 10%, to the cent. */
const raise = (cents: number) => Math.round(cents * 1.1);

const closed = (r: RestaurantRow): RestaurantRow => ({ ...r, is_open: 0, opens_at: DEMO_OPENS_AT });

/**
 * The catalog as this request should see it. `cartItem` is the first line of
 * the cart for a quote or an order; scenarios about "the cart" apply only then,
 * so browsing stays as it is.
 */
export function scenarioRepository(
  repo: CatalogRepository,
  scenario: ServerScenario,
  cartItem?: QuoteItem,
): CatalogRepository {
  switch (scenario) {
    case 'all_closed':
      return {
        ...repo,
        findRestaurants: (query) => (query.openOnly ? [] : repo.findRestaurants(query).map(closed)),
        getRestaurant: (id) => {
          const row = repo.getRestaurant(id);
          return row && closed(row);
        },
        findDishes: (query) => repo.findDishes(query).map((d) => ({ ...d, restaurant_is_open: 0 })),
        getDish: (id) => {
          const row = repo.getDish(id);
          return row && { ...row, restaurant_is_open: 0 };
        },
        getDishes: (ids) => repo.getDishes(ids).map((d) => ({ ...d, restaurant_is_open: 0 })),
      };
  }
  if (!cartItem) return repo;

  switch (scenario) {
    case 'restaurant_closed':
      return {
        ...repo,
        getRestaurant: (id) => {
          const row = repo.getRestaurant(id);
          return row && closed(row);
        },
      };
    case 'delivery_unavailable':
      return {
        ...repo,
        getRestaurant: (id) => {
          const row = repo.getRestaurant(id);
          return row && { ...row, offers_delivery: 0, offers_pickup: 1 };
        },
      };
    case 'item_sold_out':
      return {
        ...repo,
        getDishes: (ids) =>
          repo
            .getDishes(ids)
            .map((d): DishRow => (d.id === cartItem.dishId ? { ...d, is_sold_out: 1 } : d)),
      };
    case 'price_changed':
      return {
        ...repo,
        getDishes: (ids) =>
          repo.getDishes(ids).map((d) => ({ ...d, base_price_cents: raise(d.base_price_cents) })),
        listSizes: (ids) =>
          repo.listSizes(ids).map((s) => ({ ...s, price_cents: raise(s.price_cents) })),
        listOptions: (ids) =>
          repo.listOptions(ids).map((o) => ({ ...o, price_cents: raise(o.price_cents) })),
        getOptions: (ids) =>
          repo.getOptions(ids).map((o) => ({ ...o, price_cents: raise(o.price_cents) })),
      };
    case 'option_unavailable': {
      // The first line's first option, or else its size. A line with neither is left alone.
      const optionId = cartItem.optionIds[0];
      if (optionId !== undefined) {
        const off = (o: OptionRow): OptionRow =>
          o.id === optionId ? { ...o, is_available: 0 } : o;
        return {
          ...repo,
          listOptions: (ids) => repo.listOptions(ids).map(off),
          getOptions: (ids) => repo.getOptions(ids).map(off),
        };
      }
      if (cartItem.sizeId !== null) {
        return {
          ...repo,
          listSizes: (ids) => repo.listSizes(ids).filter((s) => s.id !== cartItem.sizeId),
        };
      }
      return repo;
    }
    default:
      return repo;
  }
}
