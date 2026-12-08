import { QueryClient } from '@tanstack/react-query';
import { ApiRequestError } from './client';

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // The catalog barely changes during a session (SPEC §7).
        staleTime: 5 * 60_000,
        // Retry network blips and server errors only. A 404, a 422 or a response that
        // fails its schema would come back the same.
        retry: (failureCount, error) =>
          failureCount < 2 &&
          error instanceof ApiRequestError &&
          (error.status === 0 || error.status >= 500),
        refetchOnWindowFocus: false,
      },
    },
  });
}

/**
 * The app's one client. Route loaders run outside React, so they import it
 * here rather than read it from context. Tests make their own with
 * createQueryClient().
 */
export const queryClient = createQueryClient();
