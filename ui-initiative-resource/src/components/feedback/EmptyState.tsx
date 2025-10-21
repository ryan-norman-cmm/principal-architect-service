import { FileQuestion } from 'lucide-react';

interface EmptyStateProps {
  message?: string;
  searchTerm?: string;
}

/**
 * EmptyState Component
 * Displays a friendly message when no initiatives are found
 * Handles both empty data and no search results scenarios
 *
 * @param message - Custom message to display (optional)
 * @param searchTerm - Current search term that yielded no results (optional)
 */
export const EmptyState = ({ message, searchTerm }: EmptyStateProps) => {
  const defaultMessage = searchTerm
    ? `No initiatives found matching "${searchTerm}"`
    : 'No initiative resources available';

  const description = searchTerm
    ? 'Try adjusting your search terms or clear the search to see all initiatives.'
    : 'There are currently no initiative resources to display.';

  return (
    <div
      className="flex flex-col items-center justify-center py-16 px-4"
      role="status"
      aria-live="polite"
    >
      <div className="text-center max-w-md">
        <FileQuestion
          className="h-16 w-16 text-gray-400 mx-auto mb-4"
          aria-hidden="true"
        />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          {message || defaultMessage}
        </h3>
        <p className="text-sm text-gray-600">
          {description}
        </p>
      </div>
    </div>
  );
};
