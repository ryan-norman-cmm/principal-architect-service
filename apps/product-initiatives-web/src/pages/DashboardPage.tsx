import { AdminLayout } from '../components/layouts/AdminLayout';
import { SearchBar } from '../components/search/SearchBar';
import { InitiativeCardsGrid } from '../components/initiative/InitiativeCardsGrid';
import { LoadingState } from '../components/feedback/LoadingState';
import { ErrorDisplay } from '../components/feedback/ErrorDisplay';
import { EmptyState } from '../components/feedback/EmptyState';
import { useInitiatives } from '../hooks/useInitiatives';
import { useSearch } from '../hooks/useSearch';

/**
 * DashboardPage Component
 * Main page that orchestrates all initiative resource functionality
 * Includes search, loading states, error handling, and data display
 */
export const DashboardPage = () => {
  const {
    data: initiatives = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useInitiatives();
  const { searchTerm, setSearchTerm, filteredInitiatives, resultsCount } =
    useSearch(initiatives);

  return (
    <AdminLayout>
      <div className='space-y-6'>
        {/* Search Bar */}
        <div className='max-w-2xl'>
          <SearchBar
            value={searchTerm}
            onChange={setSearchTerm}
            resultsCount={searchTerm ? resultsCount : undefined}
          />
        </div>

        {/* Loading State */}
        {isLoading && <LoadingState />}

        {/* Error State */}
        {isError && (
          <ErrorDisplay
            message={error?.message || 'Failed to load initiative resources'}
            onRetry={() => refetch()}
          />
        )}

        {/* Data Display */}
        {!isLoading && !isError && (
          <>
            {filteredInitiatives.length > 0 ? (
              <InitiativeCardsGrid initiatives={filteredInitiatives} />
            ) : (
              <EmptyState searchTerm={searchTerm} />
            )}
          </>
        )}
      </div>
    </AdminLayout>
  );
};
