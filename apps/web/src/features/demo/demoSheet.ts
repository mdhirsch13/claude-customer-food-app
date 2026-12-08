import { useSyncExternalStore } from 'react';

/** Whether the Demo Mode sheet is open. Opened from the side menu or the Demo pill. */
let open = false;
const listeners = new Set<() => void>();

export function setDemoSheetOpen(next: boolean) {
  open = next;
  listeners.forEach((listener) => listener());
}

export function useDemoSheetOpen(): boolean {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => open,
    () => false,
  );
}
