import { Hono } from 'hono';
import { ApiError, errorResponse } from './http/errors';

/**
 * Builds the API with its dependencies passed in, so tests can create an app
 * and call it with `app.request()`.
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
