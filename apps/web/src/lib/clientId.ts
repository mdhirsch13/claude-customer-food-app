import { randomUuid } from './uuid';

const KEY = 'food.clientId.v1';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Kept for the page's lifetime when storage is blocked, so orders still work until reload. */
let memory: string | null = null;

/**
 * This browser's id (SPEC §1: no login). Orders are scoped to it, so each
 * reviewer sees only their own. Made on first use and kept in localStorage.
 */
export function getClientId(): string {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved && UUID.test(saved)) return saved;
    const id = memory ?? randomUuid();
    localStorage.setItem(KEY, id);
    return id;
  } catch {
    memory ??= randomUuid();
    return memory;
  }
}
