import { createHash } from 'node:crypto';
import type { Db } from '../db/connection';
import { createSchema, markSchemaCurrent } from '../db/connection';
import {
  categories,
  dishDescriptions,
  dishNames,
  dishTemplates,
  ingredients,
  restaurants,
  type SeedDishTemplate,
  type SeedRestaurant,
} from './catalog-data';

const PRICE_LEVEL_MULTIPLIER = { 1: 0.9, 2: 1, 3: 1.2 } as const;

/** Scales a template price for the restaurant and rounds to a .49/.99 menu price. */
export function menuPrice(cents: number, priceLevel: SeedRestaurant['priceLevel']): number {
  const scaled = cents * PRICE_LEVEL_MULTIPLIER[priceLevel];
  return Math.max(99, Math.round(scaled / 50) * 50 - 1);
}

export const dishId = (restaurantId: string, slug: string) => `${restaurantId}--${slug}`;

/**
 * Each restaurant has its own photo of each dish, in its own style (D15). A
 * seed test checks that every dish on every menu has one.
 */
export const dishPhotoUrl = (restaurantId: string, slug: string) =>
  `/images/dishes/${restaurantId}/${slug}.webp`;

/**
 * A fingerprint of the seed catalog. The server reseeds a database built from
 * other data, so a menu change (names, ingredients, photos) reaches every
 * local database without `npm run db:reset`. A 31-bit integer, to fit SQLite's
 * application_id.
 */
export const SEED_VERSION =
  createHash('sha256')
    .update(
      JSON.stringify({
        categories,
        ingredients,
        dishTemplates,
        restaurants,
        dishNames,
        dishDescriptions,
        photoPath: dishPhotoUrl('<restaurant>', '<slug>'),
      }),
    )
    .digest()
    .readUInt32BE(0) >>> 1;

const templatesBySlug = new Map<string, { template: SeedDishTemplate; categoryId: string }>(
  Object.entries(dishTemplates).flatMap(([categoryId, list]) =>
    list.map((template) => [template.slug, { template, categoryId }] as const),
  ),
);

/** A restaurant's name for a dish: its own (unique across restaurants), else the template's. */
export function dishName(restaurantId: string, slug: string): string {
  return dishNames[restaurantId]?.[slug] ?? templatesBySlug.get(slug)?.template.name ?? slug;
}

/**
 * Dishes for a restaurant's carousel: one from each category it offers (its
 * first popular dish there, else its first dish), in the restaurant's category
 * order. Never two from one category: a second hot dog after the hot dog reads
 * as a repeat (Maxwell, 2026-12-08). SPEC §12 allows 2 to 4 dish photos, and
 * restaurants offer 2 to 4 categories.
 */
export function carouselDishes(
  r: Pick<SeedRestaurant, 'categories' | 'dishes' | 'popular'>,
): string[] {
  const categoryOf = (slug: string) => templatesBySlug.get(slug)?.categoryId;
  return r.categories.flatMap((categoryId) => {
    const inCategory = r.dishes.filter((slug) => categoryOf(slug) === categoryId);
    const pick = inCategory.find((slug) => r.popular.includes(slug)) ?? inCategory[0];
    return pick ? [pick] : [];
  });
}

/** Rebuilds the schema and fills it from the seed catalog in one transaction. */
export function seedDatabase(db: Db): void {
  createSchema(db);

  const insert = {
    category: db.prepare(
      'INSERT INTO categories (id, name, image_url, sort_order) VALUES (?, ?, ?, ?)',
    ),
    ingredient: db.prepare('INSERT INTO ingredients (id, name, icon) VALUES (?, ?, ?)'),
    restaurant: db.prepare(`
      INSERT INTO restaurants (id, name, description, rating, rating_count, price_level,
        delivery_fee_cents, delivery_min_minutes, delivery_max_minutes, offers_delivery,
        offers_pickup, has_offer, accepts_online_payment, is_open, opens_at)
      VALUES (@id, @name, @description, @rating, @ratingCount, @priceLevel, @deliveryFeeCents,
        @deliveryMin, @deliveryMax, @delivery, @pickup, @offer, @onlinePayment, @isOpen, @opensAt)`),
    restaurantImage: db.prepare(
      'INSERT INTO restaurant_images (restaurant_id, position, url, alt) VALUES (?, ?, ?, ?)',
    ),
    restaurantCategory: db.prepare(
      'INSERT INTO restaurant_categories (restaurant_id, category_id) VALUES (?, ?)',
    ),
    dish: db.prepare(`
      INSERT INTO dishes (id, restaurant_id, category_id, name, tagline, description, image_url,
        image_alt, base_price_cents, rating, is_popular, is_sold_out, sort_order)
      VALUES (@id, @restaurantId, @categoryId, @name, @tagline, @description, @imageUrl,
        @imageAlt, @basePriceCents, @rating, @isPopular, @isSoldOut, @sortOrder)`),
    size: db.prepare(
      'INSERT INTO dish_sizes (dish_id, label, price_cents, is_default, sort_order) VALUES (?, ?, ?, ?, ?)',
    ),
    group: db.prepare(`
      INSERT INTO dish_option_groups (dish_id, name, selection, is_required, max_selected, sort_order)
      VALUES (?, ?, ?, ?, ?, ?)`),
    option: db.prepare(`
      INSERT INTO dish_options (group_id, name, price_cents, is_default, is_available, sort_order)
      VALUES (?, ?, ?, ?, 1, ?)`),
    dishIngredient: db.prepare(
      'INSERT INTO dish_ingredients (dish_id, ingredient_id, is_allergen, sort_order) VALUES (?, ?, ?, ?)',
    ),
  };

  db.transaction(() => {
    categories.forEach((c, i) =>
      insert.category.run(c.id, c.name, `/images/categories/${c.id}.webp`, i),
    );
    for (const ing of ingredients) insert.ingredient.run(ing.id, ing.name, ing.icon);

    for (const r of restaurants) {
      insert.restaurant.run({
        id: r.id,
        name: r.name,
        description: r.description,
        rating: r.rating,
        ratingCount: r.ratingCount,
        priceLevel: r.priceLevel,
        deliveryFeeCents: r.deliveryFeeCents,
        deliveryMin: r.deliveryMinutes[0],
        deliveryMax: r.deliveryMinutes[1],
        delivery: Number(r.offers.delivery),
        pickup: Number(r.offers.pickup),
        offer: Number(r.offers.offer),
        onlinePayment: Number(r.offers.onlinePayment),
        isOpen: Number(r.isOpen),
        opensAt: r.opensAt ?? null,
      });
      r.categories.forEach((categoryId) => insert.restaurantCategory.run(r.id, categoryId));

      // Carousel: the restaurant's own photo, then one dish from each of its categories.
      const carousel = [
        { url: `/images/restaurants/${r.id}.webp`, alt: `Inside ${r.name}` },
        ...carouselDishes(r).map((slug) => ({
          url: dishPhotoUrl(r.id, slug),
          alt: dishName(r.id, slug),
        })),
      ];
      carousel.forEach((img, i) => insert.restaurantImage.run(r.id, i, img.url, img.alt));

      r.dishes.forEach((slug, sortOrder) => {
        const entry = templatesBySlug.get(slug);
        if (!entry) throw new Error(`Unknown dish template "${slug}" in ${r.id}`);
        if (!r.categories.includes(entry.categoryId)) {
          throw new Error(`${r.id} lists ${slug} but not its category ${entry.categoryId}`);
        }
        const { template: t, categoryId } = entry;
        const id = dishId(r.id, slug);
        const name = dishName(r.id, slug);
        insert.dish.run({
          id,
          restaurantId: r.id,
          categoryId,
          name,
          tagline: t.tagline,
          description: dishDescriptions[r.id]?.[slug] ?? t.description,
          imageUrl: dishPhotoUrl(r.id, slug),
          imageAlt: `${name}: ${t.tagline}`,
          basePriceCents: menuPrice(t.priceCents, r.priceLevel),
          // Stable per-dish variation around the restaurant's rating.
          rating: Math.min(5, Math.round((r.rating - 0.2 + (sortOrder % 4) * 0.1) * 10) / 10),
          isPopular: Number(r.popular.includes(slug)),
          isSoldOut: Number(r.soldOut?.includes(slug) ?? false),
          sortOrder,
        });
        t.sizes?.forEach((s, i) =>
          insert.size.run(
            id,
            s.label,
            menuPrice(s.priceCents, r.priceLevel),
            Number(s.isDefault ?? false),
            i,
          ),
        );
        t.optionGroups?.forEach((g, gi) => {
          const groupId = insert.group.run(
            id,
            g.name,
            g.selection,
            Number(g.isRequired),
            g.maxSelected ?? 1,
            gi,
          ).lastInsertRowid;
          g.options.forEach((o, oi) =>
            insert.option.run(groupId, o.name, o.priceCents ?? 0, Number(o.isDefault ?? false), oi),
          );
        });
        t.ingredients.forEach((raw, i) => {
          const isAllergen = raw.endsWith('!');
          insert.dishIngredient.run(id, raw.replace('!', ''), Number(isAllergen), i);
        });
      });
    }
    markSchemaCurrent(db, SEED_VERSION);
  })();
}
