/** Server entry point: opens the database, mounts static files and starts listening. */
import { serve } from '@hono/node-server';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { createApp } from './app';
import { config } from './config';
import { isSchemaCurrent, openDatabase } from './db/connection';
import { installedPhotoUrl, mountStatic } from './http/static';
import { SEED_VERSION, seedDatabase } from './seed/seed';

mkdirSync(dirname(config.databaseFile), { recursive: true });
const db = openDatabase(config.databaseFile);
if (!isSchemaCurrent(db, SEED_VERSION)) {
  // First run, or the schema or menu data changed: build the demo data so `npm run dev` just works.
  // This drops every table, orders included (README, "Reset the data").
  seedDatabase(db);
  console.log(`Seeded a fresh database at ${config.databaseFile}`);
}

const app = createApp(db, {
  photoUrl: installedPhotoUrl(config.imagesDir),
  demoMode: config.demoMode,
});
mountStatic(app, config);

serve({ fetch: app.fetch, port: config.port }, ({ port }) => {
  console.log(`API listening on http://localhost:${port}`);
});

const shutdown = () => {
  db.close();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
