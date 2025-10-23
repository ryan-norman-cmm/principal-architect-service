import axios from 'axios';

export interface ErrorResponse {
  error: true;
  message: string;
  statusCode?: number;
  details?: unknown;
}

export interface ToolResponse {
  content: Array<{
    type: 'text';
    text: string;
  }>;
  isError?: boolean;
}

export function handleToolError(error: unknown): ToolResponse {
  if (axios.isAxiosError(error)) {
    const errorMessage = error.response?.data?.message || error.message;
    const statusCode = error.response?.status;
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            error: true,
            message: errorMessage,
            statusCode,
            details: error.response?.data,
          } as ErrorResponse),
        },
      ],
      isError: true,
    };
  }

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify({
          error: true,
          message:
            error instanceof Error ? error.message : 'Unknown error occurred',
        } as ErrorResponse),
      },
    ],
    isError: true,
  };
}
