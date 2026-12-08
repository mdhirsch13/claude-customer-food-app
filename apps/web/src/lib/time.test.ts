import { describe, expect, it } from 'vitest';
import { formatAt } from './time';

describe('formatAt', () => {
  const now = new Date(2026, 11, 8, 18, 30);
  it('adds the day only when it was not today', () => {
    expect(formatAt(new Date(2026, 11, 8, 9, 5).toISOString(), now)).toBe('at 9:05 AM');
    expect(formatAt(new Date(2026, 11, 7, 21, 0).toISOString(), now)).toBe('yesterday at 9:00 PM');
    expect(formatAt(new Date(2026, 11, 1, 12, 30).toISOString(), now)).toBe('on Dec 1 at 12:30 PM');
  });
});
