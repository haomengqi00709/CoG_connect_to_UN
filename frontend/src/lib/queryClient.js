import { QueryClient } from '@tanstack/react-query';

/**
 * Shared QueryClient instance.
 *
 * Default behaviour:
 *   - staleTime  5 min  — data is considered fresh for 5 minutes; no background refetch
 *   - gcTime     10 min — inactive query cache lives 10 minutes before garbage collection
 *   - retry      1      — failed requests are retried once before surfacing an error
 *   - refetchOnWindowFocus false — prevents noisy refetches when switching browser tabs
 *
 * To invalidate a query from anywhere in the app:
 *   import { queryClient } from '@/lib/queryClient';
 *   queryClient.invalidateQueries({ queryKey: ['sdgs'] });
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
