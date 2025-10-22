import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DashboardPage } from './DashboardPage';
import { apiClient } from '../lib/apiClient';
import type { InitiativeResource } from '../types/initiative';

vi.mock('../lib/apiClient');

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

const mockInitiatives: InitiativeResource[] = [
  {
    id: '1',
    name: 'Cloud Migration',
    description: 'Migrate to AWS cloud',
    confluenceUrl: 'https://confluence.example.com/page1',
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },
  {
    id: '2',
    name: 'Security Enhancement',
    description: 'Improve security',
    createdAt: '2025-01-02T00:00:00Z',
    updatedAt: '2025-01-02T00:00:00Z',
  },
];

describe('DashboardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render loading state initially', () => {
    vi.mocked(apiClient.get).mockImplementation(
      () =>
        new Promise(() => {
          // Intentionally empty - creates pending promise
        })
    );

    render(<DashboardPage />, { wrapper: createWrapper() });

    expect(
      screen.getByRole('status', { name: 'Loading initiatives' })
    ).toBeInTheDocument();
  });

  it('should render initiatives after successful fetch', async () => {
    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: mockInitiatives });

    render(<DashboardPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('Cloud Migration')).toBeInTheDocument();
      expect(screen.getByText('Security Enhancement')).toBeInTheDocument();
    });
  });

  it.skip('should render error state when fetch fails', async () => {
    vi.mocked(apiClient.get).mockRejectedValueOnce(new Error('Network error'));

    render(<DashboardPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('Error Loading Data')).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: 'Retry loading data' })
      ).toBeInTheDocument();
    });
  });

  it.skip('should refetch data when retry button is clicked', async () => {
    vi.mocked(apiClient.get)
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce({ data: mockInitiatives });

    const user = userEvent.setup();

    render(<DashboardPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('Error Loading Data')).toBeInTheDocument();
    });

    const retryButton = screen.getByRole('button', {
      name: 'Retry loading data',
    });
    await user.click(retryButton);

    await waitFor(() => {
      expect(screen.getByText('Cloud Migration')).toBeInTheDocument();
    });
  });

  it('should filter initiatives based on search term', async () => {
    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: mockInitiatives });

    const user = userEvent.setup();

    render(<DashboardPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('Cloud Migration')).toBeInTheDocument();
    });

    const searchInput = screen.getByRole('textbox', {
      name: 'Search initiatives',
    });
    await user.type(searchInput, 'Cloud');

    await waitFor(() => {
      expect(screen.getByText('Cloud Migration')).toBeInTheDocument();
      expect(
        screen.queryByText('Security Enhancement')
      ).not.toBeInTheDocument();
    });
  });

  it('should show empty state when no initiatives match search', async () => {
    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: mockInitiatives });

    const user = userEvent.setup();

    render(<DashboardPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('Cloud Migration')).toBeInTheDocument();
    });

    const searchInput = screen.getByRole('textbox', {
      name: 'Search initiatives',
    });
    await user.type(searchInput, 'nonexistent');

    await waitFor(() => {
      expect(
        screen.getByText(/No initiatives found matching/)
      ).toBeInTheDocument();
    });
  });

  it.skip('should show empty state when no initiatives exist', async () => {
    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: [] });

    render(<DashboardPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(
        screen.getByText('No initiative resources available')
      ).toBeInTheDocument();
    });
  });

  it('should render page header', async () => {
    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: mockInitiatives });

    render(<DashboardPage />, { wrapper: createWrapper() });

    expect(screen.getByText('Initiative Resources')).toBeInTheDocument();
  });

  it('should clear search when clear button is clicked', async () => {
    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: mockInitiatives });

    const user = userEvent.setup();

    render(<DashboardPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('Cloud Migration')).toBeInTheDocument();
    });

    const searchInput = screen.getByRole('textbox', {
      name: 'Search initiatives',
    });
    await user.type(searchInput, 'Cloud');

    await waitFor(() => {
      expect(
        screen.queryByText('Security Enhancement')
      ).not.toBeInTheDocument();
    });

    const clearButton = screen.getByRole('button', { name: 'Clear search' });
    await user.click(clearButton);

    await waitFor(() => {
      expect(screen.getByText('Cloud Migration')).toBeInTheDocument();
      expect(screen.getByText('Security Enhancement')).toBeInTheDocument();
    });
  });
});
