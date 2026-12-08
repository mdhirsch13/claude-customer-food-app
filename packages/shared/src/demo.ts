/**
 * Demo Mode (SPEC §8.1, D6). Reviewers have no kitchen or flaky network to
 * trigger failures with, so the client asks for one with these headers. The
 * server honours them only when DEMO_MODE is on, and never writes anything:
 * each scenario changes what one request sees.
 */
import { z } from 'zod';

export const DEMO_SCENARIO_HEADER = 'X-Demo-Scenario';
export const DEMO_LATENCY_HEADER = 'X-Demo-Latency';

/** Scenarios the server plays out. */
export const ServerScenario = z.enum([
  'catalog_error',
  'all_closed',
  'restaurant_closed',
  'item_sold_out',
  'price_changed',
  'option_unavailable',
  'delivery_unavailable',
  'server_error',
  'restaurant_cancels',
]);
export type ServerScenario = z.infer<typeof ServerScenario>;

/** Delays a tester can pick; anything else is ignored. */
export const DEMO_LATENCIES_MS = [0, 1500, 5000] as const;
