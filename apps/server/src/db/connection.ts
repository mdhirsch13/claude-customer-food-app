import Database from 'better-sqlite3';
import { readFileSync } from 'node:fs';

export type Db = Database.Database;

const SCHEMA_VERSION = 2;
const schemaSql = readFileSync(new URL('./schema.sql', import.meta.url), 'utf8');

/**
 * Opens (and if needed creates) the database. Pass ':memory:' in tests.
 * The schema is small and the data is seed-only, so instead of migrations we
 * stamp `user_version` and rebuild from seed when it changes (`npm run db:reset`).
 */
export function openDatabase(filename: string): Db {
  const db = new Database(filename);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  return db;
}

export function isSchemaCurrent(db: Db): boolean {
  return db.pragma('user_version', { simple: true }) === SCHEMA_VERSION;
}

export function createSchema(db: Db): void {
  const tables = db
    .prepare(`SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'`)
    .pluck()
    .all() as string[];
  db.pragma('foreign_keys = OFF');
  db.transaction(() => {
    for (const table of tables) db.exec(`DROP TABLE "${table}"`);
    db.exec(schemaSql);
  })();
  db.pragma('foreign_keys = ON');
}

/** Call last, inside the seed transaction, so a failed seed is retried on the next start. */
export function markSchemaCurrent(db: Db): void {
  db.pragma(`user_version = ${SCHEMA_VERSION}`);
}
