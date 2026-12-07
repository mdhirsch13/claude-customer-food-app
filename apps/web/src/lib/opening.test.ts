import { describe, expect, it } from 'vitest';
import { earliestOpening } from './opening';

describe('earliestOpening', () => {
  it('picks the earliest clock time, morning before afternoon', () => {
    expect(earliestOpening(['5:00 PM', null, '11:30 AM', '12:15 PM'])).toBe('11:30 AM');
  });

  it('treats 12 AM as midnight and 12 PM as noon', () => {
    expect(earliestOpening(['12:00 PM', '12:30 AM'])).toBe('12:30 AM');
  });

  it('returns null when no time is known', () => {
    expect(earliestOpening([null, 'soon'])).toBeNull();
  });
});
