import { expect, test } from '@playwright/test';
import { isDesktop } from './helpers';

/*
 * Lighthouse's valid-source-maps audit fails when a large script has no map.
 * Every script Home runs names a map that loads and parses, and the maps leave
 * out the source text (the repo is not published with the site).
 */
test('every script on Home has a valid source map without the source text', async ({ page }) => {
  test.skip(!isDesktop(page), 'The build is the same for both sizes.');
  const scripts: string[] = [];
  page.on('response', (res) => {
    if (res.request().resourceType() === 'script') scripts.push(res.url());
  });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(scripts.length).toBeGreaterThan(0);

  for (const url of scripts) {
    const body = await (await page.request.get(url)).text();
    const name = /\/\/# sourceMappingURL=(\S+)\s*$/.exec(body)?.[1];
    expect(name, `${url} names a source map`).toBeTruthy();
    const res = await page.request.get(new URL(name!, url).href);
    expect(res.status(), `${name} loads`).toBe(200);
    expect(res.headers()['cache-control']).toBe('public, max-age=31536000, immutable');
    const map = (await res.json()) as {
      version: number;
      sources: string[];
      sourcesContent?: unknown;
    };
    expect(map.version).toBe(3);
    expect(map.sources.length).toBeGreaterThan(0);
    expect(map.sourcesContent).toBeUndefined();
  }
});
