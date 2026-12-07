import { Hono } from 'hono';
import { ApiError, errorResponse } from './http/errors';

/**
 * Builds the API without starting a server, so tests can call it with
 * `app.request()`. The catalog's dependencies (the database) are passed in
 * here once they exist.
 */
export function createApp() {
  const api = new Hono()
    .get('/health', (c) => c.json({ ok: true }))
    .all('*', () => {
      throw new ApiError(404, 'NOT_FOUND', 'No such endpoint.');
    });

  const app = new Hono();
  app.onError((error, c) => errorResponse(c, error));
  app.route('/api', api);
  return app;
}
