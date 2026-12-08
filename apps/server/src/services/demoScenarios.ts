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
 * The catalog as this request should see it. `cartItems` are the cart's lines
 * for a quote or an order; scenarios about "the cart" apply only then, so
 * browsing stays as it is.
 */
export function scenarioRepository(
  repo: CatalogRepository,
  scenario: ServerScenario,
  cartItems?: QuoteItem[],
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
  const cartItem = cartItems?.[0];
  if (!cartItems || !cartItem) return repo;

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
      // The first option picked in the cart, or else the first size: a line with
      // neither can't lose a choice, so it is skipped rather than left unflagged.
      const optionId = cartItems.find((item) => item.optionIds.length > 0)?.optionIds[0];
      const sizeId = cartItems.find((item) => item.sizeId !== null)?.sizeId ?? null;
      if (optionId !== undefined) {
        const off = (o: OptionRow): OptionRow =>
          o.id === optionId ? { ...o, is_available: 0 } : o;
        return {
          ...repo,
          listOptions: (ids) => repo.listOptions(ids).map(off),
          getOptions: (ids) => repo.getOptions(ids).map(off),
        };
      }
      if (sizeId !== null) {
        return {
          ...repo,
          listSizes: (ids) => repo.listSizes(ids).filter((s) => s.id !== sizeId),
        };
      }
      return repo;
    }
    default:
      return repo;
  }
}
