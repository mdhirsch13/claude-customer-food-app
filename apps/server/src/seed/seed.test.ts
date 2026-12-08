import { describe, expect, it } from 'vitest';
import { createSchema, isSchemaCurrent, openDatabase } from '../db/connection';
import { restaurants } from './catalog-data';
import { carouselDishes, menuPrice, seedDatabase } from './seed';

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

  it('only flags ingredients that contain a major allergen (FDA top 9)', () => {
    const flagged = db
      .prepare('SELECT DISTINCT ingredient_id FROM dish_ingredients WHERE is_allergen = 1')
      .pluck()
      .all() as string[];
    const containsMajorAllergen = ['bun', 'cheese', 'dough', 'egg', 'milk', 'peanut'];
    expect(flagged.filter((id) => !containsMajorAllergen.includes(id))).toEqual([]);
  });

  it('shows a dish from every category a restaurant offers in its carousel', () => {
    const categoriesInCarousel = db.prepare(
      `SELECT DISTINCT d.category_id FROM restaurant_images i
       JOIN dishes d ON d.restaurant_id = i.restaurant_id
         AND i.url = '/images/dishes/' || substr(d.id, instr(d.id, '--') + 2) || '.webp'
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

  it('never repeats a dish in a carousel', () => {
    for (const r of restaurants) {
      const slugs = carouselDishes(r);
      expect(new Set(slugs).size, r.id).toBe(slugs.length);
    }
  });

  it("picks each category's popular dish, then tops up to three from the menu", () => {
    const menu = ['margherita-pizza', 'pepperoni-pizza', 'fresh-lemonade', 'fountain-soda'];
    expect(
      carouselDishes({
        categories: ['pizza', 'drinks'],
        dishes: menu,
        popular: ['pepperoni-pizza'],
      }),
    ).toEqual(['pepperoni-pizza', 'fresh-lemonade', 'margherita-pizza']);
  });

  it("falls back to a category's first dish when none there is popular", () => {
    const menu = ['caesar-salad', 'greek-salad', 'cheesecake', 'brownie-sundae', 'iced-coffee'];
    expect(
      carouselDishes({ categories: ['salad', 'dessert', 'drinks'], dishes: menu, popular: [] }),
    ).toEqual(['caesar-salad', 'cheesecake', 'iced-coffee']);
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
    expect(isSchemaCurrent(db)).toBe(false);
    seedDatabase(db);
    expect(isSchemaCurrent(db)).toBe(true);
  });
});

describe('menuPrice', () => {
  it('scales by price level and rounds to .49/.99', () => {
    expect(menuPrice(1099, 2)).toBe(1099);
    expect(menuPrice(1099, 3)).toBe(1299);
    expect(menuPrice(1099, 1)).toBe(999);
  });
});
