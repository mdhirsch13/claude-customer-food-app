/**
 * Catalog business rules: turns repository rows into the API shapes defined
 * in @food/shared and implements search semantics (SPEC §1, §6).
 */
import {
  countActiveFilters,
  type Category,
  type DishDetail,
  type DishOptionGroup,
  type DishSummary,
  type RestaurantDetail,
  type RestaurantFilters,
  type RestaurantResponse,
  type RestaurantSummary,
  type SearchQuery,
  type SearchResponse,
  type TypeaheadQuery,
  type TypeaheadResponse,
} from '@food/shared';
import type {
  CatalogRepository,
  DishRow,
  OptionGroupRow,
  OptionRow,
  RestaurantRow,
  SizeRow,
} from '../db/repositories/catalogRepository';
import { allPhotos, bool, groupBy, type PhotoUrl } from './rows';

export function toRestaurantSummary(row: RestaurantRow, photoUrl: PhotoUrl): RestaurantSummary {
  return {
    id: row.id,
    name: row.name,
    image: { url: photoUrl(row.hero_url), alt: row.hero_alt },
    cuisines: row.cuisines ? row.cuisines.split(',') : [],
    rating: row.rating,
    ratingCount: row.rating_count,
    deliveryFeeCents: row.delivery_fee_cents,
    deliveryMinutes: { min: row.delivery_min_minutes, max: row.delivery_max_minutes },
    priceLevel: row.price_level,
    isOpen: bool(row.is_open),
    opensAt: bool(row.is_open) ? null : row.opens_at,
  };
}

function toOptionGroups(groups: OptionGroupRow[], options: OptionRow[]): DishOptionGroup[] {
  const optionsByGroup = groupBy(options, (o) => o.group_id);
  return groups.map((g) => ({
    id: g.id,
    name: g.name,
    selection: g.selection,
    isRequired: bool(g.is_required),
    maxSelected: g.max_selected,
    options: (optionsByGroup.get(g.id) ?? []).map((o) => ({
      id: o.id,
      name: o.name,
      priceCents: o.price_cents,
      isDefault: bool(o.is_default),
      isAvailable: bool(o.is_available),
    })),
  }));
}

/** A dish can be quick-added (D4) only if every required group has an available default. */
function canQuickAdd(groups: DishOptionGroup[]): boolean {
  return groups.every((g) => !g.isRequired || g.options.some((o) => o.isDefault && o.isAvailable));
}

function toDishSummary(
  row: DishRow,
  sizes: SizeRow[],
  groups: DishOptionGroup[],
  photoUrl: PhotoUrl,
): DishSummary {
  const defaultSize = sizes.find((s) => bool(s.is_default)) ?? sizes[0];
  const prices = sizes.map((s) => s.price_cents);
  return {
    id: row.id,
    name: row.name,
    tagline: row.tagline,
    image: { url: photoUrl(row.image_url), alt: row.image_alt },
    restaurant: {
      id: row.restaurant_id,
      name: row.restaurant_name,
      isOpen: bool(row.restaurant_is_open),
    },
    priceCents: defaultSize?.price_cents ?? row.base_price_cents,
    fromPrice: new Set(prices).size > 1,
    minPriceCents: prices.length ? Math.min(...prices) : row.base_price_cents,
    defaultSizeId: defaultSize?.id ?? null,
    canQuickAdd: canQuickAdd(groups),
    isSoldOut: bool(row.is_sold_out),
  };
}

export function createCatalogService(repo: CatalogRepository, photoUrl: PhotoUrl = allPhotos) {
  const summarizeRestaurant = (row: RestaurantRow) => toRestaurantSummary(row, photoUrl);

  /** Loads sizes and options for many dishes in three queries rather than 3 per dish. */
  function summarizeDishes(rows: DishRow[]): DishSummary[] {
    const ids = rows.map((r) => r.id);
    const sizesByDish = groupBy(repo.listSizes(ids), (s) => s.dish_id);
    const groupRows = repo.listOptionGroups(ids);
    const groups = toOptionGroups(groupRows, repo.listOptions(groupRows.map((g) => g.id)));
    const groupsByDish = groupBy(
      groups.map((g, i) => ({ dishId: groupRows[i]!.dish_id, group: g })),
      (entry) => entry.dishId,
    );
    return rows.map((row) =>
      toDishSummary(
        row,
        sizesByDish.get(row.id) ?? [],
        (groupsByDish.get(row.id) ?? []).map((entry) => entry.group),
        photoUrl,
      ),
    );
  }

  return {
    listCategories(): Category[] {
      return repo
        .listCategories()
        .map((c) => ({ id: c.id, name: c.name, imageUrl: photoUrl(c.image_url) }));
    },

    listRestaurants(query: {
      categoryId: string | null;
      openOnly: boolean;
      filters: RestaurantFilters;
    }): RestaurantSummary[] {
      return repo.findRestaurants(query).map(summarizeRestaurant);
    },

    getRestaurant(id: string): RestaurantResponse | null {
      const row = repo.getRestaurant(id);
      if (!row) return null;
      const restaurant: RestaurantDetail = {
        ...summarizeRestaurant(row),
        description: row.description,
        images: repo
          .listRestaurantImages(id)
          .map((img) => ({ url: photoUrl(img.url), alt: img.alt })),
        offers: {
          delivery: bool(row.offers_delivery),
          pickup: bool(row.offers_pickup),
          offer: bool(row.has_offer),
          onlinePayment: bool(row.accepts_online_payment),
        },
      };
      const dishRows = repo.findDishes({ restaurantId: id });
      const dishes = summarizeDishes(dishRows);
      const byCategory = groupBy(
        dishes.map((dish, i) => ({ dish, categoryId: dishRows[i]!.category_id })),
        (entry) => entry.categoryId,
      );
      // Sections follow the category order (same as the chips on the Home screen).
      const menu = repo
        .listCategories()
        .filter((c) => byCategory.has(c.id))
        .map((c) => ({
          category: { id: c.id, name: c.name },
          dishes: byCategory.get(c.id)!.map((entry) => entry.dish),
        }));
      return { restaurant, menu };
    },

    getDish(id: string): DishDetail | null {
      const row = repo.getDish(id);
      if (!row) return null;
      const restaurantRow = repo.getRestaurant(row.restaurant_id);
      if (!restaurantRow) return null;
      const sizes = repo.listSizes([id]);
      const groupRows = repo.listOptionGroups([id]);
      const groups = toOptionGroups(groupRows, repo.listOptions(groupRows.map((g) => g.id)));
      return {
        ...toDishSummary(row, sizes, groups, photoUrl),
        description: row.description,
        rating: row.rating,
        sizes: sizes.map((s) => ({
          id: s.id,
          label: s.label,
          priceCents: s.price_cents,
          isDefault: bool(s.is_default),
        })),
        optionGroups: groups,
        ingredients: repo.listIngredients(id).map((i) => ({
          id: i.id,
          name: i.name,
          icon: i.icon,
          isAllergen: bool(i.is_allergen),
        })),
        restaurant: summarizeRestaurant(restaurantRow),
      };
    },

    listPopularDishes(query: { categoryId: string | null; limit: number }): DishSummary[] {
      return summarizeDishes(
        repo.findDishes({ categoryId: query.categoryId, popularOnly: true, limit: query.limit }),
      );
    },

    /**
     * Search by text and/or category. Filters narrow restaurants; dishes are
     * then limited to restaurants that pass the filters (SPEC §1).
     */
    search(query: SearchQuery): SearchResponse {
      const { q: text, category: categoryId, limit } = query;
      const filters: RestaurantFilters = {
        offers: query.offers,
        maxDeliveryMinutes: query.maxDeliveryMinutes,
        price: query.price,
        minRating: query.minRating,
      };
      const hasFilters = countActiveFilters(filters) > 0;

      const restaurants = repo.findRestaurants({ text, categoryId, filters }).slice(0, limit);
      const allowedRestaurantIds = hasFilters
        ? repo.findRestaurants({ filters }).map((r) => r.id)
        : undefined;
      const dishes = repo.findDishes({
        text,
        categoryId,
        restaurantIds: allowedRestaurantIds,
        limit,
      });

      // Counted without the limit: the empty state promises this many results.
      const totalWithoutFilters =
        repo.findRestaurants({ text, categoryId }).length +
        repo.findDishes({ text, categoryId }).length;

      return {
        restaurants: restaurants.map(summarizeRestaurant),
        dishes: summarizeDishes(dishes),
        totalWithoutFilters,
      };
    },

    /**
     * Completions for the search field (D17): names that start with what was
     * typed; the client shows the first one inline. A name used twice (say a
     * category and a dish) is offered once, as the higher-ranked kind.
     */
    typeahead({ q, limit }: TypeaheadQuery): TypeaheadResponse {
      const seen = new Set<string>();
      const suggestions = repo
        .findNamesStartingWith(q, limit * 3)
        .filter((row) => {
          const key = row.text.toLowerCase();
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        })
        .slice(0, limit);
      return { suggestions };
    },
  };
}

export type CatalogService = ReturnType<typeof createCatalogService>;
