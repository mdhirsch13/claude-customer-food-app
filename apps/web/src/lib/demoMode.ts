/**
 * Demo Mode settings (SPEC §8.1, D6), kept in localStorage and sent with
 * every API request as headers. The server plays the scenario out.
 */
import {
  DEMO_LATENCIES_MS,
  DEMO_LATENCY_HEADER,
  DEMO_SCENARIO_HEADER,
  ServerScenario,
} from '@food/shared';
import { useLocalStorage } from './useLocalStorage';

export type DemoLatency = (typeof DEMO_LATENCIES_MS)[number];

export interface DemoSettings {
  scenario: ServerScenario | null;
  latencyMs: DemoLatency;
}

export const DEMO_STORAGE_KEY = 'food.demo.v1';
export const DEMO_OFF: DemoSettings = { scenario: null, latencyMs: 0 };

function isDemoSettings(value: unknown): value is DemoSettings {
  if (typeof value !== 'object' || value === null) return false;
  const { scenario, latencyMs } = value as Record<string, unknown>;
  return (
    (scenario === null || ServerScenario.safeParse(scenario).success) &&
    (DEMO_LATENCIES_MS as readonly unknown[]).includes(latencyMs)
  );
}

export function useDemoMode() {
  return useLocalStorage(DEMO_STORAGE_KEY, DEMO_OFF, isDemoSettings);
}

export const isDemoActive = (settings: DemoSettings) =>
  settings.scenario !== null || settings.latencyMs > 0;

/** Headers for the API client, read fresh for every request. */
export function demoHeaders(): Record<string, string> {
  let settings = DEMO_OFF;
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(DEMO_STORAGE_KEY) ?? 'null');
    if (isDemoSettings(parsed)) settings = parsed;
  } catch {
    // Storage blocked or corrupted: Demo Mode is off.
  }
  const headers: Record<string, string> = {};
  if (settings.scenario) headers[DEMO_SCENARIO_HEADER] = settings.scenario;
  if (settings.latencyMs > 0) headers[DEMO_LATENCY_HEADER] = String(settings.latencyMs);
  return headers;
}
