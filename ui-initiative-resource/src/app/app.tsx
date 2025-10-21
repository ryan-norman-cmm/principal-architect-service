import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Route, Routes } from 'react-router-dom';
import { DashboardPage } from '../pages/DashboardPage';

/**
 * QueryClient configuration
 * - 5 minute stale time for optimal caching
 * - 10 minute garbage collection time
 * - Retry failed requests up to 3 times
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      retry: 3,
      refetchOnWindowFocus: false,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
      </Routes>
    </QueryClientProvider>
  );
}

export default App;


