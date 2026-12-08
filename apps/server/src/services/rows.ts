/** Small helpers every service uses to turn database rows into API shapes. */

/** SQLite stores booleans as 0 or 1. */
export const bool = (value: number) => value === 1;

/**
 * Maps a stored image path to the URL clients should load, or null when the
 * photo isn't installed yet (D10), so clients draw a placeholder without a 404.
 */
export type PhotoUrl = (path: string) => string | null;
export const allPhotos: PhotoUrl = (path) => path;

export function groupBy<T, K>(items: T[], key: (item: T) => K): Map<K, T[]> {
  const map = new Map<K, T[]>();
  for (const item of items) {
    const list = map.get(key(item));
    if (list) list.push(item);
    else map.set(key(item), [item]);
  }
  return map;
}
