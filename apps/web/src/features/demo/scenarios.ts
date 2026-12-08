import type { DemoScenario, DemoSettings } from '../../lib/demoMode';

/** What each scenario is called in the panel, and what a tester will see (SPEC §8.1). */
export const SCENARIOS: { id: DemoScenario; label: string; note: string }[] = [
  {
    id: 'restaurant_closed',
    label: 'Restaurant closed',
    note: "Your cart's restaurant has just closed. Place order is disabled.",
  },
  {
    id: 'item_sold_out',
    label: 'Item sold out',
    note: 'The first item in your cart is sold out and must be removed.',
  },
  {
    id: 'price_changed',
    label: 'Prices went up',
    note: 'Prices in your cart rise 10%. Ordering at the old total is refused.',
  },
  {
    id: 'option_unavailable',
    label: 'Choice unavailable',
    note: "A size or option you picked can't be had, on the first item that has one.",
  },
  {
    id: 'delivery_unavailable',
    label: 'Delivery unavailable',
    note: 'The restaurant offers pickup only, so the cart switches to it.',
  },
  {
    id: 'server_error',
    label: 'Server error',
    note: 'Placing an order fails. Try again keeps your cart.',
  },
  {
    id: 'timeout',
    label: 'Order times out',
    note: 'The order is placed, but its answer never arrives. Check again finds it, with no duplicate.',
  },
  {
    id: 'restaurant_cancels',
    label: 'Restaurant cancels',
    note: 'Orders placed now are cancelled when they would start preparing. Order again refills the cart.',
  },
  {
    id: 'offline',
    label: 'Offline',
    note: "Every request fails as if there were no connection. Screens you've seen still show.",
  },
  {
    id: 'all_closed',
    label: 'Everything closed',
    note: 'Every restaurant is closed, as late at night.',
  },
  {
    id: 'catalog_error',
    label: 'Catalog error',
    note: 'Browsing fails, to show the error states.',
  },
];

export const scenarioLabel = (id: DemoScenario) => SCENARIOS.find((s) => s.id === id)?.label ?? id;

/** What is on, such as "Restaurant closed · 5s delay", for the pill and the side menu. */
export function demoSummary(settings: DemoSettings): string {
  return [
    settings.scenario ? scenarioLabel(settings.scenario) : null,
    settings.latencyMs > 0 ? `${settings.latencyMs / 1000}s delay` : null,
  ]
    .filter(Boolean)
    .join(' · ');
}
