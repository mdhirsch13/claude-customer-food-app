/**
 * Browser security headers for every response (pages, API, photos), and a
 * size limit on request bodies. Nothing here changes what the app does; it
 * narrows what a page or a request could be made to do.
 */
import type { MiddlewareHandler } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { secureHeaders } from 'hono/secure-headers';
import { ApiError } from './errors';

/**
 * Everything the built app loads comes from its own origin: scripts, styles,
 * fonts (self-hosted) and photos. Inline styles stay allowed because Radix
 * adds a <style> element to lock scrolling while a dialog is open.
 */
const CONTENT_SECURITY_POLICY = {
  defaultSrc: ["'self'"],
  scriptSrc: ["'self'"],
  styleSrc: ["'self'", "'unsafe-inline'"],
  imgSrc: ["'self'", 'data:', 'blob:'],
  fontSrc: ["'self'"],
  connectSrc: ["'self'"],
  objectSrc: ["'none'"],
  baseUri: ["'self'"],
  formAction: ["'self'"],
  frameAncestors: ["'none'"],
};

export const securityHeaders: MiddlewareHandler = secureHeaders({
  contentSecurityPolicy: CONTENT_SECURITY_POLICY,
  xFrameOptions: 'DENY',
  referrerPolicy: 'strict-origin-when-cross-origin',
  // HTTPS is the host's job (a deploy terminates TLS in front of this server);
  // sent from localhost, HSTS would only get in the way.
  strictTransportSecurity: false,
  permissionsPolicy: { camera: [], microphone: [], geolocation: [], payment: [] },
});

/** The largest valid cart (50 lines, 20 options each) is under 12 KB of JSON; far bigger is refused unread. */
export const MAX_BODY_BYTES = 64 * 1024;

export const limitBody: MiddlewareHandler = bodyLimit({
  maxSize: MAX_BODY_BYTES,
  onError: () => {
    throw new ApiError(413, 'VALIDATION', 'The request is too large.');
  },
});
