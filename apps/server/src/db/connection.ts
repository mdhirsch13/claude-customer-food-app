import Database from 'better-sqlite3';
import { readFileSync } from 'node:fs';

export type Db = Database.Database;

const SCHEMA_VERSION = 2;
const schemaSql = readFileSync(new URL('./schema.sql', import.meta.url), 'utf8');

/**
 * Opens (and if needed creates) the database. Pass ':memory:' in tests.
 * The schema is small and the data is seed-only, so instead of migrations we
 * stamp `user_version` with the schema version and `application_id` with the
 * seed data's version, and rebuild from seed when either changes (or on
 * `npm run db:reset`).
 */
export function openDatabase(filename: string): Db {
  const db = new Database(filename);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  return db;
}

/** True when the database has this schema and was seeded from data of this version. */
export function isSchemaCurrent(db: Db, dataVersion = 0): boolean {
  return (
    db.pragma('user_version', { simple: true }) === SCHEMA_VERSION &&
    db.pragma('application_id', { simple: true }) === dataVersion
  );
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
export function markSchemaCurrent(db: Db, dataVersion = 0): void {
  db.pragma(`user_version = ${SCHEMA_VERSION}`);
  db.pragma(`application_id = ${Math.trunc(dataVersion)}`);
}
