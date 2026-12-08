import { useCallback, useMemo, useSyncExternalStore } from 'react';

/**
 * Client state persisted to localStorage (SPEC §7), shared by every component
 * using the same key and kept in sync across tabs.
 */
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

function parse<T>(raw: string | null, fallback: T, validate: (value: unknown) => value is T): T {
  if (raw === null) return fallback;
  try {
    const parsed: unknown = JSON.parse(raw);
    return validate(parsed) ? parsed : fallback;
  } catch {
    return fallback; // corrupted JSON: behave as empty
  }
}

function readRaw(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // storage blocked (e.g. some private modes)
  }
}

/** The setter returns false when the value couldn't be saved. */
export function useLocalStorage<T>(
  key: string,
  fallback: T,
  validate: (value: unknown) => value is T,
): [T, (next: T | ((prev: T) => T)) => boolean] {
  // Cache the raw string so getSnapshot returns a stable value between renders.
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw(key),
    () => null,
  );
  // Parse only when the stored string changes, so the value keeps its identity between renders.
  const value = useMemo(() => parse(raw, fallback, validate), [raw, fallback, validate]);

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      const current = parse(readRaw(key), fallback, validate);
      const resolved = typeof next === 'function' ? (next as (prev: T) => T)(current) : next;
      let saved = true;
      try {
        localStorage.setItem(key, JSON.stringify(resolved));
      } catch {
        saved = false; // storage blocked or full: nothing changed
      }
      notify();
      return saved;
    },
    [key, fallback, validate],
  );

  return [value, setValue];
}
