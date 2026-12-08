/**
 * Demo Mode settings (SPEC §8.1, D6), kept in localStorage. Server scenarios
 * go with every API request as headers, and the server plays them out. The
 * network ones (offline, timeout) are played out by the API client, since a
 * server can't fake its own unreachability.
 */
import {
  DEMO_LATENCIES_MS,
  DEMO_LATENCY_HEADER,
  DEMO_SCENARIO_HEADER,
  ServerScenario,
} from '@food/shared';
import { useLocalStorage } from './useLocalStorage';

export type DemoLatency = (typeof DEMO_LATENCIES_MS)[number];

/** Scenarios the API client plays out itself. */
export const CLIENT_SCENARIOS = ['offline', 'timeout'] as const;
export type ClientScenario = (typeof CLIENT_SCENARIOS)[number];
export type DemoScenario = ServerScenario | ClientScenario;

const isClientScenario = (value: unknown): value is ClientScenario =>
  (CLIENT_SCENARIOS as readonly unknown[]).includes(value);

export interface DemoSettings {
  scenario: DemoScenario | null;
  latencyMs: DemoLatency;
}

export const DEMO_STORAGE_KEY = 'food.demo.v1';
export const DEMO_OFF: DemoSettings = { scenario: null, latencyMs: 0 };

function isDemoSettings(value: unknown): value is DemoSettings {
  if (typeof value !== 'object' || value === null) return false;
  const { scenario, latencyMs } = value as Record<string, unknown>;
  return (
    (scenario === null ||
      ServerScenario.safeParse(scenario).success ||
      isClientScenario(scenario)) &&
    (DEMO_LATENCIES_MS as readonly unknown[]).includes(latencyMs)
  );
}

export function useDemoMode() {
  return useLocalStorage(DEMO_STORAGE_KEY, DEMO_OFF, isDemoSettings);
}

export const isDemoActive = (settings: DemoSettings) =>
  settings.scenario !== null || settings.latencyMs > 0;

/** The settings as stored now, for the API client to read fresh on every request. */
export function readDemoSettings(): DemoSettings {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(DEMO_STORAGE_KEY) ?? 'null');
    if (isDemoSettings(parsed)) return parsed;
  } catch {
    // Storage blocked or corrupted: Demo Mode is off.
  }
  return DEMO_OFF;
}

/** Headers that ask the server for a scenario or a delay. Client scenarios stay here. */
export function demoHeaders(settings: DemoSettings = readDemoSettings()): Record<string, string> {
  const headers: Record<string, string> = {};
  if (settings.scenario && !isClientScenario(settings.scenario)) {
    headers[DEMO_SCENARIO_HEADER] = settings.scenario;
  }
  if (settings.latencyMs > 0) headers[DEMO_LATENCY_HEADER] = String(settings.latencyMs);
  return headers;
}
