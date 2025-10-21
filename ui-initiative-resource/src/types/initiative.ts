/**
 * Initiative Resource data model
 * Represents an initiative fetched from the principal-architect-service API
 */
export interface InitiativeResource {
  id: string;                  // UUID from backend
  name: string;                // Required field
  description?: string;        // Optional, truncated to 150 chars in UI
  confluenceUrl?: string;      // Optional external link
  jiraUrl?: string;            // Optional external link
  createdAt: string;           // ISO 8601 timestamp
  updatedAt: string;           // ISO 8601 timestamp
}

/**
 * API response wrapper for initiative resources
 */
export interface InitiativeResourcesResponse {
  data: InitiativeResource[];
  total: number;
}

/**
 * Generic success response from API
 */
export interface SuccessResponse<T> {
  data: T;
  status: number;
}

/**
 * Error response from API
 */
export interface ErrorResponse {
  error: true;
  message: string;
  statusCode: number;
  details?: unknown;
}
