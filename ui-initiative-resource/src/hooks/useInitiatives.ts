import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../lib/apiClient';
import type { InitiativeResource } from '../types/initiative';

/**
 * React Query hook for fetching initiative resources
 * Implements 5-minute stale time for optimal performance
 *
 * @returns Query result with initiatives data, loading, and error states
 */
export const useInitiatives = () => {
  return useQuery<InitiativeResource[], Error>({
    queryKey: ['initiatives'],
    queryFn: async () => {
      const response = await apiClient.get<InitiativeResource[]>(
        '/initiative-resources'
      );
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
    retry: 3,
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};
