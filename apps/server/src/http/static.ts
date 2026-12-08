/** Static files: bundled photos (D10) and, in production, the built web app. */
import { serveStatic } from '@hono/node-server/serve-static';
import type { Hono } from 'hono';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { PhotoUrl } from '../services/rows';

/**
 * Photos are added by hand (D14). A restaurant's own photo of a dish
 * (`dishes/<restaurant>/<slug>.webp`) falls back to the shared photo of that
 * dish (`dishes/<slug>.webp`). Missing ones are reported as null so the web app
 * draws its placeholder straight away instead of requesting a file that 404s.
 */
export function installedPhotoUrl(imagesDir: string): PhotoUrl {
  const installed = (path: string) => existsSync(join(imagesDir, path.replace(/^\/images\//, '')));
  return (path) => {
    if (installed(path)) return path;
    const shared = path.replace(/^\/images\/dishes\/[^/]+\/([^/]+\.webp)$/, '/images/dishes/$1');
    return shared !== path && installed(shared) ? shared : null;
  };
}

/** The encodings an Accept-Encoding header allows, without parameters; those with q=0 are refused. */
export function acceptedEncodings(header: string): string[] {
  return header
    .split(',')
    .map((entry) => entry.split(';').map((part) => part.trim()))
    .filter(([name, ...params]) => name && !params.some((p) => /^q=0(?:\.0*)?$/i.test(p)))
    .map(([name]) => name!.toLowerCase());
}

export function mountStatic(app: Hono, dirs: { imagesDir: string; webDistDir: string }): void {
  // Photos are named after the dish or restaurant, so a replaced photo keeps its
  // URL (D10). Cache for an hour, not forever, so a new photo shows up the same day.
  // (serveStatic's onFound runs after the response is built, too late to add a header.)
  app.use('/images/*', async (c, next) => {
    await next();
    if (c.res.ok) c.header('Cache-Control', 'public, max-age=3600');
  });
  app.use(
    '/images/*',
    serveStatic({
      root: dirs.imagesDir,
      rewriteRequestPath: (path) => path.replace(/^\/images/, ''),
    }),
  );

  // In production the API also serves the built web app, with an SPA fallback.
  if (!existsSync(dirs.webDistDir)) return;
  const indexHtml = readFileSync(join(dirs.webDistDir, 'index.html'), 'utf8');
  // Vite puts a content hash in every file name under /assets, so a changed
  // file gets a new URL: browsers may keep these for a year without asking.
  // The app page (served for / and as the fallback) names the current hashes,
  // so browsers must always check it is fresh.
  app.use('/*', async (c, next) => {
    await next();
    if (!c.res.ok || c.req.path.startsWith('/api/') || c.req.path.startsWith('/images/')) return;
    if (c.req.path.startsWith('/assets/')) {
      c.header('Cache-Control', 'public, max-age=31536000, immutable');
      // serveStatic only adds Vary to a compressed copy. The plain copy needs it too,
      // or a shared cache could hand that uncompressed copy to everyone for a year.
      if (!/accept-encoding/i.test(c.res.headers.get('Vary') ?? '')) {
        c.header('Vary', 'Accept-Encoding', { append: true });
      }
    } else if (c.res.headers.get('Content-Type')?.startsWith('text/html')) {
      c.header('Cache-Control', 'no-cache');
    }
  });
  // serveStatic matches `br` and `gzip` exactly, so `br;q=1.0` would get no compression.
  app.use('/*', async (c, next) => {
    const accepted = c.req.header('Accept-Encoding');
    if (accepted?.includes(';')) {
      c.req.raw.headers.set('Accept-Encoding', acceptedEncodings(accepted).join(', '));
    }
    await next();
  });
  // The build writes .br and .gz copies of text files (the precompress plugin in apps/web/vite.config.ts).
  app.use('/*', serveStatic({ root: dirs.webDistDir, precompressed: true }));
  // Only page navigations get index.html; a missing image or asset is a real 404.
  // Anything under /assets is a 404 too, or the page would get the asset's year-long cache.
  app.get('*', (c) =>
    /^\/(?:images|assets)\//.test(c.req.path) || /\.\w+$/.test(c.req.path)
      ? c.notFound()
      : c.html(indexHtml),
  );
}
