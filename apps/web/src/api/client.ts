/**
 * The one place the web app talks HTTP. Every response is validated against
 * the shared zod schema, so a contract mismatch fails loudly in development
 * instead of rendering undefined.
 */
import { ApiErrorBody, type ErrorCode } from '@food/shared';
import type { z } from 'zod';
import { demoHeaders } from '../lib/demoMode';

export class ApiRequestError extends Error {
  constructor(
    /** 0 means the request never got a response (offline, DNS, CORS...). */
    readonly status: number,
    readonly code: ErrorCode | 'NETWORK',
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

/** POSTs a JSON body, e.g. the cart for a quote. */
export function apiPost<T extends z.ZodType>(
  path: string,
  body: unknown,
  schema: T,
  signal?: AbortSignal,
  headers: Record<string, string> = {},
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
  );
}

async function request<T extends z.ZodType>(
  path: string,
  init: RequestInit,
  schema: T,
): Promise<z.infer<T>> {
  const signal = init.signal;
  // Demo Mode asks the server for a scenario or a delay (SPEC §8.1).
  const headers = { ...demoHeaders(), ...(init.headers as Record<string, string>) };
  let response: Response;
  try {
    response = await fetch(`/api${path}`, { ...init, headers });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiRequestError(0, 'NETWORK', "We couldn't reach the server. Check your connection.");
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
