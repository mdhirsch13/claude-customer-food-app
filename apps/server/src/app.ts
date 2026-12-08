import { Hono } from 'hono';
import type { Db } from './db/connection';
import { createCatalogRepository } from './db/repositories/catalogRepository';
import { ApiError, errorResponse } from './http/errors';
import { cartRoutes } from './routes/cartRoutes';
import { catalogRoutes } from './routes/catalogRoutes';
import { createCartService } from './services/cartService';
import { createCatalogService } from './services/catalogService';
import { allPhotos, type PhotoUrl } from './services/rows';

/**
 * Builds the API with its dependencies passed in, so tests can create an app
 * over an in-memory database and call it with `app.request()`.
 */
export function createApp(db: Db, options: { photoUrl?: PhotoUrl } = {}) {
  const repo = createCatalogRepository(db);
  const photoUrl = options.photoUrl ?? allPhotos;
  const catalog = createCatalogService(repo, photoUrl);
  const cart = createCartService(repo, photoUrl);

  const api = new Hono()
    .get('/health', (c) => c.json({ ok: true }))
    .route('/', catalogRoutes(catalog))
    .route('/', cartRoutes(cart))
    .all('*', () => {
      throw new ApiError(404, 'NOT_FOUND', 'No such endpoint.');
    });

  const app = new Hono();
  app.onError((error, c) => errorResponse(c, error));
  app.route('/api', api);
  return app;
}
