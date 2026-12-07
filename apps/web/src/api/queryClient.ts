import { QueryClient } from '@tanstack/react-query';
import { ApiRequestError } from './client';

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // The catalog barely changes during a session (SPEC §7).
        staleTime: 5 * 60_000,
        // Retry network blips, but not answers like 404 or 422 that won't change.
        retry: (failureCount, error) =>
          failureCount < 2 &&
          (!(error instanceof ApiRequestError) || error.status === 0 || error.status >= 500),
        refetchOnWindowFocus: false,
      },
    },
  });
}
