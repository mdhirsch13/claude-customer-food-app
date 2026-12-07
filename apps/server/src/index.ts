/** Server entry point: builds the app and starts listening. */
import { serve } from '@hono/node-server';
import { createApp } from './app';
import { config } from './config';

const app = createApp();

serve({ fetch: app.fetch, port: config.port }, ({ port }) => {
  console.log(`API listening on http://localhost:${port}`);
});
