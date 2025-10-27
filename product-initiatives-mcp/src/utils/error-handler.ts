import axios from 'axios';

export interface ErrorResponse {
  error: true;
  message: string;
  statusCode?: number;
  details?: unknown;
  suggestion?: string;
}

export interface ToolResponse {
  content: Array<{
    type: 'text';
    text: string;
  }>;
  isError?: boolean;
}

/**
 * Generate a helpful suggestion based on the error context
 */
function generateErrorSuggestion(
  statusCode?: number,
  errorData?: unknown
): string | undefined {
  if (!statusCode) return undefined;

  switch (statusCode) {
    case 400:
      if (
        errorData &&
        typeof errorData === 'object' &&
        'details' in errorData &&
        Array.isArray(errorData.details)
      ) {
        const fields = errorData.details
          .map(
            (d: unknown) =>
              (d &&
                typeof d === 'object' &&
                ('field' in d
                  ? d.field
                  : 'property' in d
                  ? d.property
                  : null)) ||
              null
          )
          .filter(Boolean);
        if (fields.length > 0) {
          return `Check the following fields for validation errors: ${fields.join(
            ', '
          )}. Ensure all required fields are provided and values match the expected format.`;
        }
      }
      return 'Bad request. Please check that all required fields are provided and all values are in the correct format.';

    case 404:
      return 'Resource not found. Verify the ID exists and try using the list tool to see available resources.';

    case 409:
      return 'Resource conflict. This may be a duplicate or the resource is in a state that prevents this operation.';

    case 422:
      return 'Validation failed. Review the field requirements in the tool description and ensure all values meet the specified constraints.';

    case 500:
      return 'Internal server error. The API encountered an unexpected condition. Please try again or contact support if the issue persists.';

    case 503:
      return 'Service unavailable. The API server may be temporarily down. Please try again in a few moments.';

    default:
      if (statusCode >= 400 && statusCode < 500) {
        return 'Client error. Please review your input parameters and try again.';
      } else if (statusCode >= 500) {
        return 'Server error. Please try again later or contact support.';
      }
      return undefined;
  }
}

/**
 * Create a human-readable error message from API error details
 */
function formatErrorMessage(errorMessage: string, errorData?: unknown): string {
  // If we have validation details, format them nicely
  if (
    errorData &&
    typeof errorData === 'object' &&
    'details' in errorData &&
    Array.isArray(errorData.details)
  ) {
    const validationErrors = errorData.details
      .map((detail: unknown) => {
        if (!detail || typeof detail !== 'object') return '';
        const field =
          ('field' in detail && detail.field) ||
          ('property' in detail && detail.property) ||
          'unknown';
        const message =
          ('message' in detail && detail.message) ||
          ('constraints' in detail && detail.constraints) ||
          'invalid value';
        return `  • ${field}: ${
          typeof message === 'object' ? JSON.stringify(message) : message
        }`;
      })
      .join('\n');

    return `${errorMessage}\n\nValidation errors:\n${validationErrors}`;
  }

  return errorMessage;
}

export function handleToolError(error: unknown): ToolResponse {
  if (axios.isAxiosError(error)) {
    const errorData = error.response?.data;
    const statusCode = error.response?.status;
    const rawMessage = errorData?.message || error.message;

    // Format the error message with details
    const formattedMessage = formatErrorMessage(rawMessage, errorData);

    // Generate a helpful suggestion
    const suggestion = generateErrorSuggestion(statusCode, errorData);

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              error: true,
              message: formattedMessage,
              statusCode,
              suggestion,
              details: errorData,
            } as ErrorResponse,
            null,
            2
          ),
        },
      ],
      isError: true,
    };
  }

  // Handle non-Axios errors
  const message =
    error instanceof Error ? error.message : 'Unknown error occurred';
  const suggestion =
    'An unexpected error occurred. Please check your input and try again.';

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(
          {
            error: true,
            message,
            suggestion,
          } as ErrorResponse,
          null,
          2
        ),
      },
    ],
    isError: true,
  };
}
