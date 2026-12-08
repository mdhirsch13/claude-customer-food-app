/**
 * Imported first by main.tsx, before anything is parsed. Zod normally probes
 * whether it may compile parsers with `new Function`; the server's Content
 * Security Policy forbids eval, so the probe logs a CSP violation on every page
 * load. Jitless parsing skips the probe; our payloads are small, so the speed
 * difference doesn't show.
 */
import { z } from 'zod';

z.config({ jitless: true });
