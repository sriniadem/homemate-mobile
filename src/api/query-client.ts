import { QueryClient } from '@tanstack/react-query';

import { isApiError } from './errors';

const MAX_RETRIES = 2;

/** Online-first (ADR-017): short-lived cache, retries only for network and server errors. */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        retry: (failureCount, error) =>
          failureCount < MAX_RETRIES && (!isApiError(error) || error.retryable),
      },
      mutations: {
        // Mutations are retried by the user, not automatically: writes use Idempotency-Key where the contract needs it.
        retry: false,
      },
    },
  });
}
