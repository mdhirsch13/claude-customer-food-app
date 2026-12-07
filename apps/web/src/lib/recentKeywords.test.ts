import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useRecentKeywords } from './recentKeywords';

describe('useRecentKeywords', () => {
  beforeEach(() => localStorage.clear());

  it('keeps the latest search first and drops case-insensitive repeats', () => {
    const { result } = renderHook(() => useRecentKeywords());
    act(() => result.current.add('Pizza'));
    act(() => result.current.add('burger'));
    act(() => result.current.add('  pizza '));
    expect(result.current.keywords).toEqual(['pizza', 'burger']);
  });

  it('remembers at most 8 searches', () => {
    const { result } = renderHook(() => useRecentKeywords());
    for (let i = 1; i <= 10; i++) act(() => result.current.add(`dish ${i}`));
    expect(result.current.keywords).toHaveLength(8);
    expect(result.current.keywords[0]).toBe('dish 10');
  });

  it('ignores stored data that is not a list of strings', () => {
    localStorage.setItem('food.recentKeywords.v1', '{"oops":1}');
    const { result } = renderHook(() => useRecentKeywords());
    expect(result.current.keywords).toEqual([]);
  });
});
