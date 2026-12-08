import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { config } from '../config';
import { createSchema, isSchemaCurrent, openDatabase } from '../db/connection';
import { restaurants } from './catalog-data';
import { carouselDishes, dishPhotoUrl, menuPrice, SEED_VERSION, seedDatabase } from './seed';

describe('seed data', () => {
  const db = openDatabase(':memory:');
  seedDatabase(db);
  const count = (sql: string) => (db.prepare(sql).pluck().get() as number) ?? 0;

  it('gives every sized dish exactly one default size', () => {
    expect(
      count(`SELECT COUNT(*) FROM (SELECT dish_id FROM dish_sizes
             GROUP BY dish_id HAVING SUM(is_default) <> 1)`),
    ).toBe(0);
  });

  it('only gives sizes to pizzas and fountain sodas (D5)', () => {
    const slugs = db
      .prepare(`SELECT DISTINCT substr(dish_id, instr(dish_id, '--') + 2) FROM dish_sizes`)
      .pluck()
      .all() as string[];
    expect(slugs.every((s) => s.endsWith('-pizza') || s === 'fountain-soda')).toBe(true);
  });

  it('has exactly one sold-out dish and one closed restaurant (SPEC §12)', () => {
    expect(count('SELECT COUNT(*) FROM dishes WHERE is_sold_out = 1')).toBe(1);
    expect(count('SELECT COUNT(*) FROM restaurants WHERE is_open = 0')).toBe(1);
  });

  it('only flags major allergens (FDA top 9), named as the allergen itself', () => {
    const flagged = db
      .prepare('SELECT DISTINCT ingredient_id FROM dish_ingredients WHERE is_allergen = 1')
      .pluck()
      .all() as string[];
    const containsMajorAllergen = ['egg', 'fish', 'milk', 'peanut', 'tree-nuts', 'wheat'];
    expect(flagged.filter((id) => !containsMajorAllergen.includes(id))).toEqual([]);
  });

  it('shows a dish from every category a restaurant offers in its carousel', () => {
    const categoriesInCarousel = db.prepare(
      `SELECT DISTINCT d.category_id FROM restaurant_images i
       JOIN dishes d ON d.restaurant_id = i.restaurant_id
         AND i.url = d.image_url
       WHERE i.restaurant_id = ?`,
    );
    for (const r of restaurants) {
      const shown = categoriesInCarousel.pluck().all(r.id) as string[];
      expect(shown.sort(), r.id).toEqual([...r.categories].sort());
      const dishSlides = count(
        `SELECT COUNT(*) FROM restaurant_images WHERE restaurant_id = '${r.id}' AND position > 0`,
      );
      expect(dishSlides, r.id).toBeGreaterThanOrEqual(2);
      expect(dishSlides, r.id).toBeLessThanOrEqual(4);
    }
  });

  it('shows one dish per category in a carousel, never two', () => {
    for (const r of restaurants) {
      const slugs = carouselDishes(r);
      expect(slugs.length, r.id).toBe(r.categories.length);
    }
  });

  it("picks each category's popular dish and nothing more", () => {
    const menu = ['margherita-pizza', 'pepperoni-pizza', 'fresh-lemonade', 'fountain-soda'];
    expect(
      carouselDishes({
        categories: ['pizza', 'drinks'],
        dishes: menu,
        popular: ['pepperoni-pizza'],
      }),
    ).toEqual(['pepperoni-pizza', 'fresh-lemonade']);
  });

  it("falls back to a category's first dish when none there is popular", () => {
    const menu = ['caesar-salad', 'greek-salad', 'cheesecake', 'brownie-sundae', 'iced-coffee'];
    expect(
      carouselDishes({ categories: ['salad', 'dessert', 'drinks'], dishes: menu, popular: [] }),
    ).toEqual(['caesar-salad', 'cheesecake', 'iced-coffee']);
  });

  it("has a photo of every dish on every menu, in that restaurant's own folder (D15)", () => {
    const missing = restaurants.flatMap((r) =>
      r.dishes
        .map((slug) => dishPhotoUrl(r.id, slug))
        .filter((url) => !existsSync(join(config.imagesDir, url.replace(/^\/images\//, '')))),
    );
    expect(missing).toEqual([]);
  });

  it('names every dish uniquely across restaurants', () => {
    const names = db.prepare('SELECT name FROM dishes').pluck().all() as string[];
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
  });

  it('flags an allergen on every dish that has it', () => {
    const flagged = db
      .prepare('SELECT DISTINCT ingredient_id FROM dish_ingredients WHERE is_allergen = 1')
      .pluck()
      .all() as string[];
    const unflagged = db
      .prepare('SELECT DISTINCT ingredient_id FROM dish_ingredients WHERE is_allergen = 0')
      .pluck()
      .all() as string[];
    expect(unflagged.filter((id) => flagged.includes(id))).toEqual([]);
  });

  it('is idempotent: seeding twice gives the same data', () => {
    const before = count('SELECT COUNT(*) FROM dishes');
    seedDatabase(db);
    expect(count('SELECT COUNT(*) FROM dishes')).toBe(before);
  });
});

describe('schema version', () => {
  it('is only marked current once the seed data is in', () => {
    const db = openDatabase(':memory:');
    createSchema(db);
    expect(isSchemaCurrent(db, SEED_VERSION)).toBe(false);
    seedDatabase(db);
    expect(isSchemaCurrent(db, SEED_VERSION)).toBe(true);
  });

  it('reports a database seeded from other menu data as stale, so it is rebuilt', () => {
    const db = openDatabase(':memory:');
    seedDatabase(db);
    expect(isSchemaCurrent(db, SEED_VERSION + 1)).toBe(false);
    expect(SEED_VERSION).toBeGreaterThan(0);
    expect(SEED_VERSION).toBeLessThan(2 ** 31);
  });
});

describe('menuPrice', () => {
  it('scales by price level and rounds to .49/.99', () => {
    expect(menuPrice(1099, 2)).toBe(1099);
    expect(menuPrice(1099, 3)).toBe(1299);
    expect(menuPrice(1099, 1)).toBe(999);
  });
});
