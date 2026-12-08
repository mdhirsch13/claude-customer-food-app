/**
 * The one place the web app talks HTTP. Every response is validated against
 * the shared zod schema, so a contract mismatch fails loudly in development
 * instead of rendering undefined.
 */
import { ApiErrorBody, type ErrorCode } from '@food/shared';
import type { z } from 'zod';
import { demoHeaders, readDemoSettings } from '../lib/demoMode';

export class ApiRequestError extends Error {
  constructor(
    /** 0 means no response was read (offline, DNS, CORS, a timeout...). */
    readonly status: number,
    /** TIMEOUT: the request may have reached the server, so its outcome is unknown. */
    readonly code: ErrorCode | 'NETWORK' | 'TIMEOUT',
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
  }

  get isNotFound() {
    return this.code === 'NOT_FOUND';
  }
}

export function apiGet<T extends z.ZodType>(
  path: string,
  schema: T,
  signal?: AbortSignal,
  headers: Record<string, string> = {},
): Promise<z.infer<T>> {
  return request(path, { signal, headers: { Accept: 'application/json', ...headers } }, schema);
}

/**
 * How long to wait for a response before giving up with a TIMEOUT error.
 * `dropResponse` is Demo Mode's `timeout` (SPEC §8.1): the request still
 * reaches the server and is acted on, but its answer is never read, as when
 * a connection drops on the way back.
 */
export interface Timeout {
  ms: number;
  dropResponse?: boolean;
}

/** POSTs a JSON body, e.g. the cart for a quote. */
export function apiPost<T extends z.ZodType>(
  path: string,
  body: unknown,
  schema: T,
  signal?: AbortSignal,
  headers: Record<string, string> = {},
  timeout?: Timeout,
): Promise<z.infer<T>> {
  return request(
    path,
    {
      method: 'POST',
      signal,
      headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
    },
    schema,
    timeout,
  );
}

const networkError = () =>
  new ApiRequestError(0, 'NETWORK', "We couldn't reach the server. Check your connection.");

/** Waits for the response for at most `timeout.ms`, then calls `abort`. */
function withTimeout(
  sent: Promise<Response>,
  { ms, dropResponse = false }: Timeout,
  abort: () => void,
): Promise<Response> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      abort();
      reject(new ApiRequestError(0, 'TIMEOUT', 'The server took too long to answer.'));
    }, ms);
    if (dropResponse) {
      sent.catch(() => {});
      return;
    }
    sent.then(
      (response) => {
        clearTimeout(timer);
        resolve(response);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error instanceof Error ? error : new Error(String(error)));
      },
    );
  });
}

async function request<T extends z.ZodType>(
  path: string,
  init: RequestInit,
  schema: T,
  timeout?: Timeout,
): Promise<z.infer<T>> {
  const demo = readDemoSettings();
  // Demo Mode (SPEC §8.1): offline fails here, before anything is sent.
  if (demo.scenario === 'offline') throw networkError();
  // The rest asks the server for a scenario or a delay.
  const headers = { ...demoHeaders(demo), ...(init.headers as Record<string, string>) };
  // A timed request (placing an order) has no caller signal, so the timeout owns the abort.
  // A dropped response is never aborted: the server must still get the request.
  const controller = timeout && !timeout.dropResponse ? new AbortController() : null;
  let response: Response;
  try {
    const sent = fetch(`/api${path}`, {
      ...init,
      headers,
      signal: timeout ? controller?.signal : init.signal,
    });
    response = timeout ? await withTimeout(sent, timeout, () => controller?.abort()) : await sent;
  } catch (error) {
    if (error instanceof ApiRequestError) throw error;
    if (init.signal?.aborted) throw error;
    throw networkError();
  }

  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const parsed = ApiErrorBody.safeParse(body);
    if (parsed.success) {
      const { code, message, details } = parsed.data.error;
      throw new ApiRequestError(response.status, code, message, details);
    }
    throw new ApiRequestError(
      response.status,
      'INTERNAL',
      'Something went wrong. Please try again.',
    );
  }
  return schema.parse(body);
}
