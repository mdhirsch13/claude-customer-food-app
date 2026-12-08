/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';

const COMPRESSIBLE = /\.(js|css|html|svg|json|map)$/;
/** Below this, compressing saves less than the extra header costs. */
const MIN_BYTES = 1024;

/**
 * Writes a Brotli (.br) and a gzip (.gz) copy next to each text file in the
 * build, once, at full compression. The server sends whichever the browser
 * accepts (serveStatic's `precompressed`), so nothing is compressed per request.
 */
function precompress(): Plugin {
  let outDir = 'dist';
  return {
    name: 'food:precompress',
    apply: 'build',
    configResolved(config) {
      // outDir is relative to Vite's root, not to wherever the build was started.
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      for (const file of readdirSync(outDir, { recursive: true, encoding: 'utf8' })) {
        if (!COMPRESSIBLE.test(file)) continue;
        const path = join(outDir, file);
        const source = readFileSync(path);
        if (source.length < MIN_BYTES) continue;
        writeFileSync(
          `${path}.br`,
          brotliCompressSync(source, {
            params: { [constants.BROTLI_PARAM_QUALITY]: constants.BROTLI_MAX_QUALITY },
          }),
        );
        writeFileSync(`${path}.gz`, gzipSync(source, { level: 9 }));
      }
    },
  };
}

const API_URL = process.env.API_URL ?? 'http://localhost:3001';

/**
 * Source maps are published by every build except production's, so local, dev
 * and stage builds can be debugged in the browser. Production is built with
 * APP_ENV=production. (Vite sets NODE_ENV=production for every build, so that
 * can't tell them apart.)
 */
const PUBLISH_SOURCE_MAPS = process.env.APP_ENV?.trim().toLowerCase() !== 'production';

export default defineConfig({
  plugins: [react(), precompress()],
  build: {
    // Published next to each file, so an error's stack trace in the browser
    // points at the TypeScript source. Browsers fetch a map only when devtools
    // are open, so visitors don't download them.
    sourcemap: PUBLISH_SOURCE_MAPS,
    rolldownOptions: {
      output: {
        // Maps hold names and line positions only, not the source text, so the
        // site doesn't publish the code. Stack traces still name the original
        // file and line. Lighthouse's audit passes and notes a warning.
        sourcemapExcludeSources: true,
        // A map can change while its script doesn't (a line moved in the source), so it
        // gets its own content hash rather than the script's name: /assets is
        // cached for a year. The script names its map, so its hash follows.
        sourcemapFileNames: 'assets/[name]-[hash].js.map',
      },
    },
  },
  server: {
    port: 5173,
    // In development the API runs separately; in production it serves this app itself.
    proxy: { '/api': API_URL, '/images': API_URL },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: { modules: { classNameStrategy: 'non-scoped' } },
  },
});
