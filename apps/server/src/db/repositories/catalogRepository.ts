/**
 * All catalog SQL lives here. Functions return plain row objects; turning rows
 * into API shapes is the job of services/catalogService.ts.
 */
import type { RestaurantFilters } from '@food/shared';
import type { Db } from '../connection';
import { placeholders } from '../sql';

export interface CategoryRow {
  id: string;
  name: string;
  image_url: string;
}

export interface RestaurantRow {
  id: string;
  name: string;
  description: string;
  rating: number;
  rating_count: number;
  price_level: 1 | 2 | 3;
  delivery_fee_cents: number;
  delivery_min_minutes: number;
  delivery_max_minutes: number;
  offers_delivery: number;
  offers_pickup: number;
  has_offer: number;
  accepts_online_payment: number;
  is_open: number;
  opens_at: string | null;
  /** Comma-separated category names, from a GROUP_CONCAT. */
  cuisines: string;
  hero_url: string;
  hero_alt: string;
}

export interface DishRow {
  id: string;
  restaurant_id: string;
  restaurant_name: string;
  restaurant_is_open: number;
  category_id: string;
  name: string;
  tagline: string;
  description: string;
  image_url: string;
  image_alt: string;
  base_price_cents: number;
  rating: number;
  is_popular: number;
  is_sold_out: number;
}

export interface SizeRow {
  id: number;
  dish_id: string;
  label: string;
  price_cents: number;
  is_default: number;
}

export interface OptionGroupRow {
  id: number;
  dish_id: string;
  name: string;
  selection: 'single' | 'multi';
  is_required: number;
  max_selected: number;
}

export interface OptionRow {
  id: number;
  group_id: number;
  name: string;
  price_cents: number;
  is_default: number;
  is_available: number;
}

export interface IngredientRow {
  id: string;
  name: string;
  icon: string;
  is_allergen: number;
}

export interface NameRow {
  text: string;
  kind: 'category' | 'restaurant' | 'dish';
}

export interface RestaurantQuery {
  categoryId?: string | null;
  text?: string | null;
  filters?: RestaurantFilters;
  openOnly?: boolean;
  ids?: string[];
}

export interface DishQuery {
  categoryId?: string | null;
  text?: string | null;
  restaurantId?: string;
  /** Only dishes from these restaurants (used to apply restaurant filters to dishes). */
  restaurantIds?: string[];
  popularOnly?: boolean;
  limit?: number;
}

const RESTAURANT_SELECT = `
  SELECT r.*,
    (SELECT GROUP_CONCAT(name, ',') FROM (
       SELECT c.name FROM restaurant_categories rc
         JOIN categories c ON c.id = rc.category_id
        WHERE rc.restaurant_id = r.id ORDER BY c.sort_order)) AS cuisines,
    hero.url AS hero_url,
    hero.alt AS hero_alt
  FROM restaurants r
  JOIN restaurant_images hero ON hero.restaurant_id = r.id AND hero.position = 0`;

const DISH_SELECT = `
  SELECT d.*, r.name AS restaurant_name, r.is_open AS restaurant_is_open
  FROM dishes d
  JOIN restaurants r ON r.id = d.restaurant_id`;

const OFFER_COLUMNS = {
  delivery: 'offers_delivery',
  pickup: 'offers_pickup',
  offer: 'has_offer',
  online_payment: 'accepts_online_payment',
} as const;

/** Escapes LIKE wildcards so a search for "100%" means the literal text. */
const escapeLike = (text: string) => text.replace(/[\\%_]/g, (c) => `\\${c}`);
const likePattern = (text: string) => `%${escapeLike(text)}%`;

export function createCatalogRepository(db: Db) {
  return {
    listCategories(): CategoryRow[] {
      return db
        .prepare('SELECT id, name, image_url FROM categories ORDER BY sort_order')
        .all() as CategoryRow[];
    },

    findRestaurants(query: RestaurantQuery): RestaurantRow[] {
      const where: string[] = [];
      const params: unknown[] = [];
      const { filters } = query;

      if (query.ids) {
        if (query.ids.length === 0) return [];
        where.push(`r.id IN (${placeholders(query.ids.length)})`);
        params.push(...query.ids);
      }
      if (query.openOnly) where.push('r.is_open = 1');
      if (query.categoryId) {
        where.push(
          'r.id IN (SELECT restaurant_id FROM restaurant_categories WHERE category_id = ?)',
        );
        params.push(query.categoryId);
      }
      if (query.text) {
        // A restaurant matches on its name, description, cuisine, or any dish name.
        const pattern = likePattern(query.text);
        where.push(`(
          r.name LIKE ? ESCAPE '\\' OR r.description LIKE ? ESCAPE '\\'
          OR r.id IN (SELECT rc.restaurant_id FROM restaurant_categories rc
                        JOIN categories c ON c.id = rc.category_id WHERE c.name LIKE ? ESCAPE '\\')
          OR r.id IN (SELECT restaurant_id FROM dishes WHERE name LIKE ? ESCAPE '\\'))`);
        params.push(pattern, pattern, pattern, pattern);
      }
      if (filters) {
        for (const offer of filters.offers) where.push(`r.${OFFER_COLUMNS[offer]} = 1`);
        if (filters.maxDeliveryMinutes !== null) {
          where.push('r.delivery_max_minutes <= ?');
          params.push(filters.maxDeliveryMinutes);
        }
        if (filters.price.length > 0) {
          where.push(`r.price_level IN (${placeholders(filters.price.length)})`);
          params.push(...filters.price);
        }
        if (filters.minRating !== null) {
          where.push('r.rating >= ?');
          params.push(filters.minRating);
        }
      }

      const sql = `${RESTAURANT_SELECT}
        ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
        ORDER BY r.is_open DESC, r.rating DESC, r.name`;
      return db.prepare(sql).all(...params) as RestaurantRow[];
    },

    getRestaurant(id: string): RestaurantRow | undefined {
      return db.prepare(`${RESTAURANT_SELECT} WHERE r.id = ?`).get(id) as RestaurantRow | undefined;
    },

    listRestaurantImages(restaurantId: string): { url: string; alt: string }[] {
      return db
        .prepare('SELECT url, alt FROM restaurant_images WHERE restaurant_id = ? ORDER BY position')
        .all(restaurantId) as { url: string; alt: string }[];
    },

    findDishes(query: DishQuery): DishRow[] {
      const where: string[] = [];
      const params: unknown[] = [];

      if (query.restaurantId) {
        where.push('d.restaurant_id = ?');
        params.push(query.restaurantId);
      }
      if (query.restaurantIds) {
        if (query.restaurantIds.length === 0) return [];
        where.push(`d.restaurant_id IN (${placeholders(query.restaurantIds.length)})`);
        params.push(...query.restaurantIds);
      }
      if (query.categoryId) {
        where.push('d.category_id = ?');
        params.push(query.categoryId);
      }
      if (query.text) {
        const pattern = likePattern(query.text);
        where.push(`(d.name LIKE ? ESCAPE '\\' OR d.tagline LIKE ? ESCAPE '\\'
          OR d.category_id IN (SELECT id FROM categories WHERE name LIKE ? ESCAPE '\\'))`);
        params.push(pattern, pattern, pattern);
      }
      if (query.popularOnly) where.push('d.is_popular = 1 AND d.is_sold_out = 0');

      // Menu order inside a restaurant; elsewhere best first, unavailable last.
      const order = query.restaurantId
        ? 'd.sort_order'
        : 'r.is_open DESC, d.is_sold_out ASC, d.is_popular DESC, d.rating DESC, d.name';
      const sql = `${DISH_SELECT}
        ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
        ORDER BY ${order}
        ${query.limit ? 'LIMIT ?' : ''}`;
      if (query.limit) params.push(query.limit);
      return db.prepare(sql).all(...params) as DishRow[];
    },

    getDish(id: string): DishRow | undefined {
      return db.prepare(`${DISH_SELECT} WHERE d.id = ?`).get(id) as DishRow | undefined;
    },

    /** Dishes by id, in no particular order; unknown ids are left out. */
    getDishes(ids: string[]): DishRow[] {
      if (ids.length === 0) return [];
      return db
        .prepare(`${DISH_SELECT} WHERE d.id IN (${placeholders(ids.length)})`)
        .all(...ids) as DishRow[];
    },

    listSizes(dishIds: string[]): SizeRow[] {
      if (dishIds.length === 0) return [];
      return db
        .prepare(
          `SELECT id, dish_id, label, price_cents, is_default FROM dish_sizes
           WHERE dish_id IN (${placeholders(dishIds.length)}) ORDER BY dish_id, sort_order`,
        )
        .all(...dishIds) as SizeRow[];
    },

    listOptionGroups(dishIds: string[]): OptionGroupRow[] {
      if (dishIds.length === 0) return [];
      return db
        .prepare(
          `SELECT id, dish_id, name, selection, is_required, max_selected FROM dish_option_groups
           WHERE dish_id IN (${placeholders(dishIds.length)}) ORDER BY dish_id, sort_order`,
        )
        .all(...dishIds) as OptionGroupRow[];
    },

    listOptions(groupIds: number[]): OptionRow[] {
      if (groupIds.length === 0) return [];
      return db
        .prepare(
          `SELECT id, group_id, name, price_cents, is_default, is_available FROM dish_options
           WHERE group_id IN (${placeholders(groupIds.length)}) ORDER BY group_id, sort_order`,
        )
        .all(...groupIds) as OptionRow[];
    },

    /** Options by id, in no particular order; unknown ids are left out. */
    getOptions(ids: number[]): OptionRow[] {
      if (ids.length === 0) return [];
      return db
        .prepare(
          `SELECT id, group_id, name, price_cents, is_default, is_available FROM dish_options
           WHERE id IN (${placeholders(ids.length)})`,
        )
        .all(...ids) as OptionRow[];
    },

    /**
     * Names that start with the prefix (ignoring case): a name equal to it
     * first, then categories in menu order, restaurants best rated first and
     * dishes popular first.
     * Duplicates are left in; the service removes them.
     */
    findNamesStartingWith(prefix: string, limit: number): NameRow[] {
      const pattern = `${escapeLike(prefix)}%`;
      return db
        .prepare(
          `SELECT text, kind FROM (
             SELECT name AS text, 'category' AS kind, 0 AS rank, sort_order AS score
               FROM categories WHERE name LIKE ? ESCAPE '\\'
             UNION ALL
             SELECT name, 'restaurant', 1, -rating FROM restaurants WHERE name LIKE ? ESCAPE '\\'
             UNION ALL
             SELECT name, 'dish', 2, -(is_popular * 10 + rating) FROM dishes WHERE name LIKE ? ESCAPE '\\'
           )
           ORDER BY lower(text) = lower(?) DESC, rank, score, length(text), text
           LIMIT ?`,
        )
        .all(pattern, pattern, pattern, prefix, limit) as NameRow[];
    },

    listIngredients(dishId: string): IngredientRow[] {
      return db
        .prepare(
          `SELECT i.id, i.name, i.icon, di.is_allergen FROM dish_ingredients di
           JOIN ingredients i ON i.id = di.ingredient_id
           WHERE di.dish_id = ? ORDER BY di.sort_order`,
        )
        .all(dishId) as IngredientRow[];
    },
  };
}

export type CatalogRepository = ReturnType<typeof createCatalogRepository>;
