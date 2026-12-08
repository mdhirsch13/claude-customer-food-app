import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app';
import { openDatabase } from '../db/connection';
import { seedDatabase } from '../seed/seed';
import { acceptedEncodings, installedPhotoUrl, mountStatic } from './static';

const root = mkdtempSync(join(tmpdir(), 'food-static-'));
const imagesDir = join(root, 'images');
const webDistDir = join(root, 'dist');
let app: ReturnType<typeof createApp>;

beforeAll(() => {
  mkdirSync(join(imagesDir, 'dishes'), { recursive: true });
  writeFileSync(join(imagesDir, 'dishes', 'cobb-salad.webp'), 'photo');
  mkdirSync(join(imagesDir, 'dishes', 'green-fork'), { recursive: true });
  writeFileSync(join(imagesDir, 'dishes', 'green-fork', 'cobb-salad.webp'), 'photo');
  mkdirSync(join(webDistDir, 'assets'), { recursive: true });
  writeFileSync(join(webDistDir, 'index.html'), '<!doctype html><title>app</title>');
  writeFileSync(join(webDistDir, 'assets', 'app.js'), 'console.log(1)');
  writeFileSync(join(webDistDir, 'assets', 'app.js.br'), 'brotli bytes');
  writeFileSync(join(webDistDir, 'assets', 'app-abc123.js.map'), '{"version":3}');
  writeFileSync(join(webDistDir, 'assets', 'app-abc123.js.map.br'), 'brotli map bytes');

  const db = openDatabase(':memory:');
  seedDatabase(db);
  app = createApp(db);
  mountStatic(app, { imagesDir, webDistDir });
});

describe('installedPhotoUrl', () => {
  it('keeps the URL of a photo that exists and reports a missing one as null', () => {
    const photoUrl = installedPhotoUrl(imagesDir);
    expect(photoUrl('/images/dishes/cobb-salad.webp')).toMatch(
      /^\/images\/dishes\/cobb-salad\.webp\?v=[0-9a-f]{10}$/,
    );
    expect(photoUrl('/images/dishes/pad-thai.webp')).toBeNull();
    // A restaurant's own photo; another restaurant's photo of the dish never stands in for it.
    expect(photoUrl('/images/dishes/green-fork/cobb-salad.webp')).toMatch(
      /^\/images\/dishes\/green-fork\/cobb-salad\.webp\?v=/,
    );
    expect(photoUrl('/images/dishes/rose-garden/cobb-salad.webp')).toBeNull();
  });

  it('gives a replaced photo a new URL, so browsers fetch it instead of a cached copy', () => {
    const photoUrl = installedPhotoUrl(imagesDir);
    const path = '/images/dishes/green-fork/caesar-salad.webp';
    const file = join(imagesDir, 'dishes', 'green-fork', 'caesar-salad.webp');
    writeFileSync(file, 'old photo');
    const before = photoUrl(path);
    expect(photoUrl(path)).toBe(before);
    writeFileSync(file, 'new photo, re-shot');
    expect(photoUrl(path)).not.toBe(before);
  });
});

describe('static files', () => {
  it('caches a versioned photo for a year and a bare one for an hour', async () => {
    const versioned = await app.request('/images/dishes/cobb-salad.webp?v=0123456789');
    expect(versioned.status).toBe(200);
    expect(versioned.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable');
    const bare = await app.request('/images/dishes/cobb-salad.webp');
    expect(bare.headers.get('Cache-Control')).toBe('public, max-age=3600');
  });

  it('returns 404 for a missing photo or asset instead of the app page', async () => {
    expect((await app.request('/images/dishes/pad-thai.webp')).status).toBe(404);
    expect((await app.request('/assets/missing.js')).status).toBe(404);
    // Without an extension too, so the page never picks up the assets' year-long cache.
    for (const path of ['/assets/', '/assets/missing']) {
      const res = await app.request(path);
      expect(res.status).toBe(404);
      expect(res.headers.get('Cache-Control')).toBeNull();
    }
  });

  it('lets browsers keep hashed assets for a year, but always revalidate the app page', async () => {
    const asset = await app.request('/assets/app.js');
    expect(asset.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable');
    for (const path of ['/', '/restaurants/rose-garden']) {
      expect((await app.request(path)).headers.get('Cache-Control')).toBe('no-cache');
    }
    expect((await app.request('/assets/missing.js')).headers.get('Cache-Control')).toBeNull();
  });

  it("sends the build's Brotli copy to browsers that accept it", async () => {
    const res = await app.request('/assets/app.js', { headers: { 'Accept-Encoding': 'gzip, br' } });
    expect(res.headers.get('Content-Encoding')).toBe('br');
    expect(res.headers.get('Content-Type')).toMatch(/javascript/);
    expect(res.headers.get('Vary')).toMatch(/Accept-Encoding/);
    expect(await res.text()).toBe('brotli bytes');
  });

  it('serves source maps like scripts: compressed, varying by encoding, kept a year', async () => {
    const res = await app.request('/assets/app-abc123.js.map', {
      headers: { 'Accept-Encoding': 'br' },
    });
    expect(res.headers.get('Content-Encoding')).toBe('br');
    expect(res.headers.get('Content-Type')).toMatch(/application\/json/);
    expect(res.headers.get('Vary')).toMatch(/Accept-Encoding/);
    expect(res.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable');
    const plain = await app.request('/assets/app-abc123.js.map');
    expect(plain.headers.get('Vary')).toBe('Accept-Encoding');
    expect(await plain.text()).toBe('{"version":3}');
  });

  it('still compresses when Accept-Encoding has q-values, and honours q=0', async () => {
    const res = await app.request('/assets/app.js', {
      headers: { 'Accept-Encoding': 'br;q=1.0, gzip;q=0.8' },
    });
    expect(res.headers.get('Content-Encoding')).toBe('br');
    const refused = await app.request('/assets/app.js', {
      headers: { 'Accept-Encoding': 'br;q=0, identity' },
    });
    expect(refused.headers.get('Content-Encoding')).toBeNull();
    expect(acceptedEncodings('gzip;q=0.8, BR ; q=1, zstd;q=0.000, deflate')).toEqual([
      'gzip',
      'br',
      'deflate',
    ]);
  });

  it('marks the plain copy as varying by encoding too, so shared caches keep both', async () => {
    const res = await app.request('/assets/app.js');
    expect(res.headers.get('Content-Encoding')).toBeNull();
    expect(res.headers.get('Vary')).toBe('Accept-Encoding');
    const br = await app.request('/assets/app.js', { headers: { 'Accept-Encoding': 'br' } });
    expect(br.headers.get('Vary')).toBe('Accept-Encoding');
  });

  it('serves built assets, and the app page for any other navigation', async () => {
    expect(await (await app.request('/assets/app.js')).text()).toBe('console.log(1)');
    const page = await app.request('/restaurants/rose-garden');
    expect(page.headers.get('Content-Type')).toMatch(/text\/html/);
    expect(await page.text()).toContain('<title>app</title>');
  });

  it('sends security headers with pages, photos and the API alike', async () => {
    for (const path of ['/', '/images/dishes/cobb-salad.webp', '/api/health']) {
      const res = await app.request(path);
      const csp = res.headers.get('Content-Security-Policy') ?? '';
      expect(csp).toContain("default-src 'self'");
      expect(csp).toContain("script-src 'self'");
      expect(csp).toContain("frame-ancestors 'none'");
      expect(csp).toContain("img-src 'self';");
      expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
      expect(res.headers.get('X-Frame-Options')).toBe('DENY');
      expect(res.headers.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin');
      expect(res.headers.get('Strict-Transport-Security')).toBeNull();
    }
  });

  it('leaves unknown API paths to the API, as JSON', async () => {
    const res = await app.request('/api/nope');
    expect(res.status).toBe(404);
    expect(res.headers.get('Content-Type')).toMatch(/application\/json/);
  });
});
