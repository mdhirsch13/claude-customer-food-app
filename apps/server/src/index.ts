/** Server entry point: opens the database, mounts static files and starts listening. */
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createApp } from './app';
import { config } from './config';
import { isSchemaCurrent, openDatabase } from './db/connection';
import { seedDatabase } from './seed/seed';

mkdirSync(dirname(config.databaseFile), { recursive: true });
const db = openDatabase(config.databaseFile);
if (!isSchemaCurrent(db)) {
  // First run (or the schema changed): build the demo data so `npm run dev` just works.
  seedDatabase(db);
  console.log(`Seeded a fresh database at ${config.databaseFile}`);
}

// Photos are added by hand (D10). Report missing ones as null so the web app
// draws its placeholder straight away instead of requesting a file that 404s.
const photoUrl = (path: string) =>
  existsSync(join(config.imagesDir, path.replace(/^\/images\//, ''))) ? path : null;
const app = createApp(db, { photoUrl });

// Photos are named after the dish or restaurant, so a replaced photo keeps its
// URL (D10). Cache for an hour, not forever, so a new photo shows up the same day.
// (serveStatic's onFound runs after the response is built, too late to add a header.)
app.use('/images/*', async (c, next) => {
  await next();
  if (c.res.ok) c.header('Cache-Control', 'public, max-age=3600');
});
app.use(
  '/images/*',
  serveStatic({
    root: config.imagesDir,
    rewriteRequestPath: (path) => path.replace(/^\/images/, ''),
  }),
);

// In production the API also serves the built web app, with an SPA fallback.
if (existsSync(config.webDistDir)) {
  const indexHtml = readFileSync(`${config.webDistDir}/index.html`, 'utf8');
  app.use('/*', serveStatic({ root: config.webDistDir }));
  // Only page navigations get index.html; a missing image or asset is a real 404.
  app.get('*', (c) =>
    c.req.path.startsWith('/images/') || /\.\w+$/.test(c.req.path)
      ? c.notFound()
      : c.html(indexHtml),
  );
}

serve({ fetch: app.fetch, port: config.port }, ({ port }) => {
  console.log(`API listening on http://localhost:${port}`);
});

const shutdown = () => {
  db.close();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
