import { Hono } from 'hono';
import type { Db } from './db/connection';
import { createCatalogRepository } from './db/repositories/catalogRepository';
import { createOrdersRepository } from './db/repositories/ordersRepository';
import { ApiError, errorResponse } from './http/errors';
import { cartRoutes } from './routes/cartRoutes';
import { catalogRoutes } from './routes/catalogRoutes';
import { orderRoutes } from './routes/orderRoutes';
import { createCartService } from './services/cartService';
import { createCatalogService } from './services/catalogService';
import { createOrderService } from './services/orderService';
import { allPhotos, type PhotoUrl } from './services/rows';

/**
 * Builds the API with its dependencies passed in, so tests can create an app
 * over an in-memory database and call it with `app.request()`. `now` lets
 * tests move the clock to watch an order's status advance.
 */
export function createApp(db: Db, options: { photoUrl?: PhotoUrl; now?: () => Date } = {}) {
  const repo = createCatalogRepository(db);
  const photoUrl = options.photoUrl ?? allPhotos;
  const catalog = createCatalogService(repo, photoUrl);
  const cart = createCartService(repo, photoUrl);
  const orders = createOrderService({
    orders: createOrdersRepository(db),
    catalog: repo,
    cart,
    photoUrl,
    now: options.now ?? (() => new Date()),
  });

  const api = new Hono()
    .get('/health', (c) => c.json({ ok: true }))
    .route('/', catalogRoutes(catalog))
    .route('/', cartRoutes(cart))
    .route('/', orderRoutes(orders))
    .all('*', () => {
      throw new ApiError(404, 'NOT_FOUND', 'No such endpoint.');
    });

  const app = new Hono();
  app.onError((error, c) => errorResponse(c, error));
  app.route('/api', api);
  return app;
}
