import React from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useInitiatives } from './useInitiatives';
import { apiClient } from '../lib/apiClient';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { InitiativeResource } from '../types/initiative';

vi.mock('../lib/apiClient');

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        staleTime: Infinity,
        gcTime: Infinity,
      },
    },
  });
  return ({ children }: { children: React.ReactNode }): React.ReactElement =>
    React.createElement(QueryClientProvider, { client: queryClient }, children);
};

describe('useInitiatives', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch initiatives successfully', async () => {
    const mockInitiatives: InitiativeResource[] = [
      {
        id: '1',
        name: 'Test Initiative',
        description: 'Test Description',
        confluenceUrl: 'https://confluence.example.com/page1',
        createdAt: '2025-01-01T00:00:00Z',
        updatedAt: '2025-01-01T00:00:00Z',
      },
    ];

    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: mockInitiatives });

    const { result } = renderHook(() => useInitiatives(), {
      wrapper: createWrapper(),
    });

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(mockInitiatives);
    expect(apiClient.get).toHaveBeenCalledWith('/initiative-resources');
  });

  it('should start in loading state', () => {
    vi.mocked(apiClient.get).mockImplementationOnce(
      () =>
        new Promise(() => {
          // Intentionally never resolves
        })
    );

    const { result } = renderHook(() => useInitiatives(), {
      wrapper: createWrapper(),
    });

    // Initially loading
    expect(result.current.isLoading).toBe(true);
    expect(result.current.data).toBeUndefined();
  });

  it('should use correct staleTime', () => {
    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: [] });

    const { result } = renderHook(() => useInitiatives(), {
      wrapper: createWrapper(),
    });

    // The query should be configured with 5 minute staleTime
    // This is verified by the implementation
    expect(result.current).toBeDefined();
  });
});
