import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { config } from '../config';
import { CARD_COPY_WIDTHS, COPIES_MANIFEST, copyName, isCopy, sha256 } from './copies';

/** Width and height from a WebP file's header (lossy, lossless or extended). */
function webpSize(path: string): { width: number; height: number } {
  const b = readFileSync(path);
  const chunk = b.toString('ascii', 12, 16);
  if (chunk === 'VP8 ')
    return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
  if (chunk === 'VP8L') {
    const bits = b.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  if (chunk === 'VP8X') return { width: b.readUIntLE(24, 3) + 1, height: b.readUIntLE(27, 3) + 1 };
  throw new Error(`${path} is not a WebP`);
}

const manifest = JSON.parse(readFileSync(COPIES_MANIFEST, 'utf8')) as Record<string, string>;
const HOW_TO_FIX = 'run `npm run photos:copies -w @food/server`';

describe.each(Object.entries(CARD_COPY_WIDTHS))('card-size copies of %s', (folder, width) => {
  const dir = join(config.imagesDir, folder);
  const files = readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .map((f) => f.split(sep).join('/'))
    .filter((f) => f.endsWith('.webp'));
  const photos = files.filter((f) => !isCopy(f));

  it(`has a ${width}px copy of every photo, made from the photo as it is now`, () => {
    for (const photo of photos) {
      const copy = join(dir, copyName(photo, width));
      expect(existsSync(copy), `${folder}/${photo} has no copy: ${HOW_TO_FIX}`).toBe(true);
      expect(manifest[`${folder}/${photo}`], `${folder}/${photo} changed: ${HOW_TO_FIX}`).toBe(
        sha256(join(dir, photo)),
      );
      const full = webpSize(join(dir, photo));
      const small = webpSize(copy);
      expect(small.width).toBe(width);
      expect(Math.abs(small.height - (full.height * width) / full.width)).toBeLessThanOrEqual(1);
    }
  });

  it('has no copy left over from a removed photo', () => {
    const orphans = files
      .filter(isCopy)
      .filter((c) => !photos.includes(c.replace(/\.\d+w\.webp$/, '.webp')));
    expect(orphans).toEqual([]);
  });
});
