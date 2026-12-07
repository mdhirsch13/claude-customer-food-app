import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';

const KEY = 'food.recentKeywords.v1';
const MAX = 8;
const EMPTY: string[] = [];

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');

/** Last 8 searches, most recent first, case-insensitively de-duplicated (SPEC §1). */
export function useRecentKeywords() {
  const [keywords, setKeywords] = useLocalStorage(KEY, EMPTY, isStringArray);

  const add = useCallback(
    (keyword: string) => {
      const trimmed = keyword.trim();
      if (!trimmed) return;
      setKeywords((prev) =>
        [trimmed, ...prev.filter((k) => k.toLowerCase() !== trimmed.toLowerCase())].slice(0, MAX),
      );
    },
    [setKeywords],
  );
  const remove = useCallback(
    (keyword: string) => setKeywords((prev) => prev.filter((k) => k !== keyword)),
    [setKeywords],
  );
  const clear = useCallback(() => setKeywords(EMPTY), [setKeywords]);

  return { keywords, add, remove, clear };
}
