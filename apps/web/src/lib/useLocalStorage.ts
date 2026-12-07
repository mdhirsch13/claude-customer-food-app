import { useCallback, useSyncExternalStore } from 'react';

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

function read<T>(key: string, fallback: T, validate: (value: unknown) => value is T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return validate(parsed) ? parsed : fallback;
  } catch {
    return fallback; // private mode, quota, or corrupted JSON: behave as empty
  }
}

export function useLocalStorage<T>(
  key: string,
  fallback: T,
  validate: (value: unknown) => value is T,
): [T, (next: T | ((prev: T) => T)) => void] {
  // Cache the raw string so getSnapshot returns a stable value between renders.
  const raw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key),
    () => null,
  );
  const value = raw === null ? fallback : read(key, fallback, validate);

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      const current = read(key, fallback, validate);
      const resolved = typeof next === 'function' ? (next as (prev: T) => T)(current) : next;
      try {
        localStorage.setItem(key, JSON.stringify(resolved));
      } catch {
        // Storage unavailable: the change lives for this render only.
      }
      notify();
    },
    [key, fallback, validate],
  );

  return [value, setValue];
}
