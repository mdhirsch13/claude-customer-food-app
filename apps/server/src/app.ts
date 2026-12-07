import { Hono } from 'hono';
import type { Db } from './db/connection';
import { createCatalogRepository } from './db/repositories/catalogRepository';
import { ApiError, errorResponse } from './http/errors';
import { catalogRoutes } from './routes/catalogRoutes';
import { createCatalogService, type PhotoUrl } from './services/catalogService';

/**
 * Builds the API with its dependencies passed in, so tests can create an app
 * over an in-memory database and call it with `app.request()`.
 */
export function createApp(db: Db, options: { photoUrl?: PhotoUrl } = {}) {
  const catalog = createCatalogService(createCatalogRepository(db), options.photoUrl);

  const api = new Hono()
    .get('/health', (c) => c.json({ ok: true }))
    .route('/', catalogRoutes(catalog))
    .all('*', () => {
      throw new ApiError(404, 'NOT_FOUND', 'No such endpoint.');
    });

  const app = new Hono();
  app.onError((error, c) => errorResponse(c, error));
  app.route('/api', api);
  return app;
}
