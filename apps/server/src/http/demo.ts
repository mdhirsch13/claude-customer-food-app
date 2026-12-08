/** Reads Demo Mode headers (SPEC §8.1). With DEMO_MODE off they change nothing. */
import {
  DEMO_LATENCIES_MS,
  DEMO_LATENCY_HEADER,
  DEMO_SCENARIO_HEADER,
  ServerScenario,
  type OrderStatus,
  type QuoteItem,
} from '@food/shared';
import type { Context, MiddlewareHandler } from 'hono';
import type { CatalogRepository } from '../db/repositories/catalogRepository';
import { scenarioRepository } from '../services/demoScenarios';
import type { Services } from '../services/services';
import { ApiError } from './errors';

/** What one request works with: its services, and the Demo Mode scenario it asked for. */
export interface RequestScope {
  services: Services;
  scenario: ServerScenario | null;
}

/**
 * Gives each request its services. With Demo Mode on and a scenario asked
 * for, they read an overlaid catalog; `cartItems` (the cart's lines)
 * says the request is a quote or an order.
 */
export type ForRequest = (c: Context, cartItems?: QuoteItem[]) => RequestScope;

function scenarioOf(c: Context): ServerScenario | null {
  const parsed = ServerScenario.safeParse(c.req.header(DEMO_SCENARIO_HEADER));
  return parsed.success ? parsed.data : null;
}

/** Delays the response by the requested demo latency, if it is one of the allowed values. */
export const demoLatency: MiddlewareHandler = async (c, next) => {
  const ms = Number(c.req.header(DEMO_LATENCY_HEADER));
  if ((DEMO_LATENCIES_MS as readonly number[]).includes(ms) && ms > 0) {
    await new Promise((resolve) => setTimeout(resolve, ms));
  }
  await next();
};

/** catalog_error: browsing endpoints fail, so their error states can be seen. */
export function failCatalogIfAsked(scenario: ServerScenario | null) {
  if (scenario === 'catalog_error') {
    throw new ApiError(500, 'SIMULATED_FAILURE', 'Demo Mode: the catalog is failing on purpose.');
  }
}

/** server_error: placing an order fails as if the server were down. */
export function failOrderIfAsked(scenario: ServerScenario | null) {
  if (scenario === 'server_error') {
    throw new ApiError(
      503,
      'SIMULATED_FAILURE',
      "We couldn't place your order. Nothing was charged.",
    );
  }
}

/** restaurant_cancels: an order placed while it is on is cancelled when it would start preparing. */
export const cancelAtStepFor = (scenario: ServerScenario | null): OrderStatus | null =>
  scenario === 'restaurant_cancels' ? 'preparing' : null;

export function forRequest(
  build: (catalog: CatalogRepository) => Services,
  catalog: CatalogRepository,
  demoMode: boolean,
): ForRequest {
  const plain: RequestScope = { services: build(catalog), scenario: null };
  if (!demoMode) return () => plain;
  return (c, cartItems) => {
    const scenario = scenarioOf(c);
    if (!scenario) return plain;
    return { services: build(scenarioRepository(catalog, scenario, cartItems)), scenario };
  };
}
