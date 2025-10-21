import { AlertCircle } from 'lucide-react';
import { Button } from '../ui/button';

interface ErrorDisplayProps {
  message: string;
  onRetry?: () => void;
}

/**
 * ErrorDisplay Component
 * Displays error messages with optional retry functionality
 * Implements WCAG 2.1 AA accessibility standards
 *
 * @param message - Error message to display to the user
 * @param onRetry - Optional callback function to retry the failed operation
 */
export const ErrorDisplay = ({ message, onRetry }: ErrorDisplayProps) => {
  return (
    <div
      className="flex flex-col items-center justify-center py-12 px-4"
      role="alert"
      aria-live="assertive"
    >
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md w-full">
        <div className="flex items-start gap-3">
          <AlertCircle
            className="h-6 w-6 text-red-600 flex-shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-red-900 mb-2">
              Error Loading Data
            </h3>
            <p className="text-sm text-red-800 mb-4">
              {message}
            </p>
            {onRetry && (
              <Button
                onClick={onRetry}
                variant="default"
                className="bg-red-600 hover:bg-red-700 text-white"
                aria-label="Retry loading data"
              >
                Retry
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
