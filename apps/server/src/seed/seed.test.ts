import { describe, expect, it } from 'vitest';
import { createSchema, isSchemaCurrent, openDatabase } from '../db/connection';
import { menuPrice, seedDatabase } from './seed';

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
