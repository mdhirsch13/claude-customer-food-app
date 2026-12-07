import { useEffect, useState } from 'react';

/** The value, once it has stopped changing for delayMs (e.g. typing in a search field). */
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}

/** Sets the tab title, e.g. "Cart · Food App" (SPEC §9). */
export function useDocumentTitle(title: string | null) {
  useEffect(() => {
    document.title = title ? `${title} · Food App` : 'Food App';
  }, [title]);
}
