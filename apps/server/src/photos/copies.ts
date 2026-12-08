import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/**
 * Smaller copies of the bundled photos for cards, so a phone doesn't decode a
 * 1200px photo to draw it 200px wide. Each copy sits beside its photo as
 * `<name>.<width>w.webp`. The web app's `photoSrcSet` offers the same widths.
 */
export const CARD_COPY_WIDTHS = { dishes: 600, restaurants: 800 } as const;
export type CopiedFolder = keyof typeof CARD_COPY_WIDTHS;

/** Records which photo each copy was made from, so a replaced photo without a fresh copy fails the tests. */
export const COPIES_MANIFEST = fileURLToPath(new URL('./photo-copies.json', import.meta.url));

export const isCopy = (file: string) => /\.\d+w\.webp$/.test(file);
export const copyName = (file: string, width: number) => file.replace(/\.webp$/, `.${width}w.webp`);
export const sha256 = (path: string) =>
  createHash('sha256').update(readFileSync(path)).digest('hex');
