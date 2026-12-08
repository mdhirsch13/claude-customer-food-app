/**
 * Catalog API contract (SPEC §6). Every response the server sends for the
 * catalog is parsed by these schemas in tests, and the web app uses the
 * inferred types, so the two sides cannot drift apart silently.
 */
import { z } from 'zod';

export const PriceLevel = z.union([z.literal(1), z.literal(2), z.literal(3)]);
export type PriceLevel = z.infer<typeof PriceLevel>;

export const Category = z.object({
  id: z.string(),
  name: z.string(),
  /** Null until the photo is installed (D10): show a placeholder. */
  imageUrl: z.string().nullable(),
});
export type Category = z.infer<typeof Category>;

/** `url` is null until the photo is installed (D10): show a placeholder. */
export const Image = z.object({ url: z.string().nullable(), alt: z.string() });
export type Image = z.infer<typeof Image>;

export const RestaurantSummary = z.object({
  id: z.string(),
  name: z.string(),
  image: Image,
  /** Category names the restaurant serves, e.g. ["Burger", "Chicken"]. */
  cuisines: z.array(z.string()),
  rating: z.number().min(0).max(5),
  ratingCount: z.number().int().nonnegative(),
  /** 0 renders as "Free". */
  deliveryFeeCents: z.number().int().nonnegative(),
  deliveryMinutes: z.object({ min: z.number().int(), max: z.number().int() }),
  priceLevel: PriceLevel,
  isOpen: z.boolean(),
  /** Display time like "5:00 PM" when closed, otherwise null. */
  opensAt: z.string().nullable(),
});
export type RestaurantSummary = z.infer<typeof RestaurantSummary>;

export const Offers = z.object({
  delivery: z.boolean(),
  pickup: z.boolean(),
  offer: z.boolean(),
  onlinePayment: z.boolean(),
});
export type Offers = z.infer<typeof Offers>;

export const DishSummary = z.object({
  id: z.string(),
  name: z.string(),
  tagline: z.string(),
  image: Image,
  restaurant: z.object({ id: z.string(), name: z.string(), isOpen: z.boolean() }),
  /** Price of the default size, or the base price for dishes without sizes. */
  priceCents: z.number().int().nonnegative(),
  /** True when sizes have different prices: the card shows "from $X" (D5). */
  fromPrice: z.boolean(),
  /** Lowest price across sizes; equals priceCents for dishes without sizes. */
  minPriceCents: z.number().int().nonnegative(),
  defaultSizeId: z.number().int().nullable(),
  /** False when a required option group has no default, so quick add must open details (D4). */
  canQuickAdd: z.boolean(),
  isSoldOut: z.boolean(),
});
export type DishSummary = z.infer<typeof DishSummary>;

export const DishSize = z.object({
  id: z.number().int(),
  label: z.string(),
  priceCents: z.number().int().nonnegative(),
  isDefault: z.boolean(),
});
export type DishSize = z.infer<typeof DishSize>;

export const DishOption = z.object({
  id: z.number().int(),
  name: z.string(),
  priceCents: z.number().int().nonnegative(),
  isDefault: z.boolean(),
  isAvailable: z.boolean(),
});
export type DishOption = z.infer<typeof DishOption>;

export const DishOptionGroup = z.object({
  id: z.number().int(),
  name: z.string(),
  selection: z.enum(['single', 'multi']),
  isRequired: z.boolean(),
  maxSelected: z.number().int().positive(),
  options: z.array(DishOption),
});
export type DishOptionGroup = z.infer<typeof DishOptionGroup>;

export const Ingredient = z.object({
  id: z.string(),
  name: z.string(),
  icon: z.string(),
  isAllergen: z.boolean(),
});
export type Ingredient = z.infer<typeof Ingredient>;

export const DishDetail = DishSummary.extend({
  description: z.string(),
  rating: z.number().min(0).max(5),
  sizes: z.array(DishSize),
  optionGroups: z.array(DishOptionGroup),
  ingredients: z.array(Ingredient),
  restaurant: RestaurantSummary,
});
export type DishDetail = z.infer<typeof DishDetail>;

export const RestaurantDetail = RestaurantSummary.extend({
  description: z.string(),
  images: z.array(Image).min(1),
  offers: Offers,
});
export type RestaurantDetail = z.infer<typeof RestaurantDetail>;

export const MenuSection = z.object({
  category: z.object({ id: z.string(), name: z.string() }),
  dishes: z.array(DishSummary),
});
export type MenuSection = z.infer<typeof MenuSection>;

// ---- Response envelopes -------------------------------------------------

export const CategoriesResponse = z.object({ categories: z.array(Category) });
export type CategoriesResponse = z.infer<typeof CategoriesResponse>;

export const RestaurantsResponse = z.object({ restaurants: z.array(RestaurantSummary) });
export type RestaurantsResponse = z.infer<typeof RestaurantsResponse>;

export const RestaurantResponse = z.object({
  restaurant: RestaurantDetail,
  menu: z.array(MenuSection),
});
export type RestaurantResponse = z.infer<typeof RestaurantResponse>;

export const DishResponse = z.object({ dish: DishDetail });
export type DishResponse = z.infer<typeof DishResponse>;

export const DishesResponse = z.object({ dishes: z.array(DishSummary) });
export type DishesResponse = z.infer<typeof DishesResponse>;

export const SearchResponse = z.object({
  dishes: z.array(DishSummary),
  restaurants: z.array(RestaurantSummary),
  /** Results the same query would return with no filters: powers "Clear filters to see N". */
  totalWithoutFilters: z.number().int().nonnegative(),
});
export type SearchResponse = z.infer<typeof SearchResponse>;

/** The longest text GET /api/typeahead completes; no name is near it. */
export const TYPEAHEAD_MAX_LENGTH = 80;

/** GET /api/typeahead: names that start with what was typed, for the search field's inline completion. */
export const TypeaheadQuery = z.object({
  q: z.string().trim().min(1).max(TYPEAHEAD_MAX_LENGTH),
  limit: z.coerce.number().int().min(1).max(10).default(5),
});
export type TypeaheadQuery = z.infer<typeof TypeaheadQuery>;

export const TypeaheadSuggestion = z.object({
  /** The full name, e.g. "Burger" for "b". It always starts with the query, ignoring case. */
  text: z.string(),
  kind: z.enum(['category', 'restaurant', 'dish']),
});
export type TypeaheadSuggestion = z.infer<typeof TypeaheadSuggestion>;

export const TypeaheadResponse = z.object({ suggestions: z.array(TypeaheadSuggestion) });
export type TypeaheadResponse = z.infer<typeof TypeaheadResponse>;
