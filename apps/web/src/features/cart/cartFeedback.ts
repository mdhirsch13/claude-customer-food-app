/**
 * What the last add to the cart did, for the cart sheet (SPEC §1: "Adding an
 * item slides up a cart sheet"). Any screen can add; the sheet lives in the
 * app shell, so this small store connects them.
 */
import { useSyncExternalStore } from 'react';

export interface CartFeedback {
  /** Changes on every add, so adding the same dish twice restarts the sheet. */
  id: number;
  status: 'added' | 'limited' | 'failed';
  message: string;
  /** The dish that was added, for the sheet's picture and title. */
  item: { name: string; imageUrl: string | null } | null;
}

let current: CartFeedback | null = null;
let nextId = 1;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

export function showCartFeedback(feedback: Omit<CartFeedback, 'id'>) {
  current = { ...feedback, id: nextId++ };
  notify();
}

/** Hides the sheet, unless a newer add replaced it meanwhile. */
export function dismissCartFeedback(id: number) {
  if (current?.id !== id) return;
  current = null;
  notify();
}

/** Hides whatever the sheet shows, e.g. when the customer moves to another screen. */
export function clearCartFeedback() {
  if (current === null) return;
  current = null;
  notify();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useCartFeedback(): CartFeedback | null {
  return useSyncExternalStore(subscribe, () => current);
}
