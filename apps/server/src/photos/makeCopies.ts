/**
 * Makes the card-size copy of every dish and restaurant photo:
 * `npm run photos:copies -w @food/server`. Run it after adding or replacing a
 * photo; the server tests fail until the copies match the photos.
 */
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { config } from '../config';
import {
  CARD_COPY_WIDTHS,
  COPIES_MANIFEST,
  copyName,
  isCopy,
  sha256,
  type CopiedFolder,
} from './copies';

const manifest: Record<string, string> = {};
for (const [folder, width] of Object.entries(CARD_COPY_WIDTHS) as [CopiedFolder, number][]) {
  const dir = join(config.imagesDir, folder);
  for (const file of readdirSync(dir)
    .filter((f) => f.endsWith('.webp') && !isCopy(f))
    .sort()) {
    const source = join(dir, file);
    await sharp(source)
      .resize({ width })
      .webp({ quality: 78, effort: 6 })
      .toFile(join(dir, copyName(file, width)));
    manifest[`${folder}/${file}`] = sha256(source);
  }
}
writeFileSync(COPIES_MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Made ${Object.keys(manifest).length} card-size copies.`);
