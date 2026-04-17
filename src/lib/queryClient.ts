import { QueryClient } from '@tanstack/react-query';

/**
 * Shared React Query client. Defaults tuned for a mobile app that toggles
 * between online/offline frequently:
 *   • staleTime 30s — screen-to-screen navigation doesn't hammer the network
 *   • retry 2 — recover from transient errors without spinning forever
 *   • refetch on reconnect — catch up after an offline stretch
 *   • no refetch on mount when data is fresh
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      retry: 2,
      refetchOnReconnect: true,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});
