import { Hono } from 'hono';
import type { Db } from './db/connection';
import { createCatalogRepository } from './db/repositories/catalogRepository';
import { createOrdersRepository } from './db/repositories/ordersRepository';
import { demoLatency, forRequest } from './http/demo';
import { ApiError, errorResponse } from './http/errors';
import { limitBody, securityHeaders } from './http/hardening';
import { cartRoutes } from './routes/cartRoutes';
import { catalogRoutes } from './routes/catalogRoutes';
import { orderRoutes } from './routes/orderRoutes';
import { createServices } from './services/services';
import { allPhotos, type PhotoUrl } from './services/rows';

export interface AppOptions {
  photoUrl?: PhotoUrl;
  /** Lets tests move the clock to watch an order's status advance. */
  now?: () => Date;
  /** Honour the Demo Mode headers (SPEC §8.1). Off unless asked for. */
  demoMode?: boolean;
}

/**
 * Builds the API with its dependencies passed in, so tests can create an app
 * over an in-memory database and call it with `app.request()`.
 */
export function createApp(db: Db, options: AppOptions = {}) {
  const orders = createOrdersRepository(db);
  const photoUrl = options.photoUrl ?? allPhotos;
  const now = options.now ?? (() => new Date());
  const demoMode = options.demoMode ?? false;
  const scope = forRequest(
    (catalog) => createServices({ catalog, orders, photoUrl, now }),
    createCatalogRepository(db),
    demoMode,
  );

  const api = new Hono();
  api.use(limitBody);
  if (demoMode) api.use(demoLatency);
  api
    .get('/health', (c) => c.json({ ok: true }))
    .route('/', catalogRoutes(scope))
    .route('/', cartRoutes(scope))
    .route('/', orderRoutes(scope))
    .all('*', () => {
      throw new ApiError(404, 'NOT_FOUND', 'No such endpoint.');
    });

  const app = new Hono();
  app.onError((error, c) => errorResponse(c, error));
  // Registered first, so pages, photos and the API all get the headers (mountStatic adds the rest).
  app.use(securityHeaders);
  app.route('/api', api);
  return app;
}
