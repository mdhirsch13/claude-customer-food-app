import { afterEach, describe, expect, it, vi } from 'vitest';
import { getClientId } from './clientId';
import { randomUuid } from './uuid';

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

afterEach(() => vi.unstubAllGlobals());

describe('randomUuid', () => {
  it('makes a v4 UUID outside a secure context, where randomUUID is missing', () => {
    vi.stubGlobal('isSecureContext', false);
    const ids = new Set(Array.from({ length: 20 }, randomUuid));
    expect(ids.size).toBe(20);
    for (const id of ids) expect(id).toMatch(UUID_V4);
  });
});

describe('getClientId', () => {
  it('makes an id once and keeps it', () => {
    const id = getClientId();
    expect(id).toMatch(UUID_V4);
    expect(getClientId()).toBe(id);
    expect(localStorage.getItem('food.clientId.v1')).toBe(id);
  });

  it('replaces a saved value that is not a UUID', () => {
    localStorage.setItem('food.clientId.v1', 'me');
    expect(getClientId()).toMatch(UUID_V4);
  });
});
