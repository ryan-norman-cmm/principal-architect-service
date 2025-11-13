/**
 * User Resolution Types
 *
 * Types for resolving @-mentions to Confluence user accounts.
 * Feature: 001-confluence-user-mentions
 */

/**
 * Represents a detected mention in ADR text
 *
 * Lifecycle: Created during mention extraction, used during resolution,
 * discarded after publishing
 *
 * @example
 * ```typescript
 * {
 *   originalText: "@john.doe",
 *   normalizedText: "john.doe",
 *   resolvedAccountId: "557058:f58131cb-b67d-43c7-b30d-6b58d40bd077",
 *   displayName: "John Doe",
 *   matchConfidence: 100
 * }
 * ```
 */
export interface UserMention {
  /**
   * Original text as it appeared in the ADR
   * @example "@john.doe"
   */
  originalText: string;

  /**
   * Normalized username (@ prefix removed, trimmed, lowercase)
   * @example "john.doe"
   */
  normalizedText: string;

  /**
   * Resolved Confluence account ID, null if resolution failed
   * @example "557058:f58131cb-b67d-43c7-b30d-6b58d40bd077"
   */
  resolvedAccountId: string | null;

  /**
   * Display name from Confluence (if resolved)
   * @example "John Doe"
   */
  displayName?: string;

  /**
   * Confidence score based on Levenshtein distance (0-100)
   * 100 = exact match, lower = less confident
   * @example 95 (Levenshtein distance 1 from match)
   */
  matchConfidence: number;
}

/**
 * Represents a Confluence user from API search results
 *
 * Source: Confluence REST API `/search/user` response
 *
 * @example
 * ```typescript
 * {
 *   accountId: "557058:f58131cb-b67d-43c7-b30d-6b58d40bd077",
 *   accountType: "atlassian",
 *   displayName: "John Doe",
 *   email: "john.doe@company.com",
 *   isExternalCollaborator: false,
 *   type: "known"
 * }
 * ```
 */
export interface ConfluenceUser {
  /**
   * Unique Confluence account ID
   * Format: "accountIdType:uuid"
   * @example "557058:f58131cb-b67d-43c7-b30d-6b58d40bd077"
   */
  accountId: string;

  /**
   * User account type (usually "atlassian")
   */
  accountType: string;

  /**
   * Display name shown in Confluence UI
   * @example "John Doe"
   */
  displayName: string;

  /**
   * User email address (may be null due to privacy settings)
   * @example "john.doe@company.com"
   */
  email?: string | null;

  /**
   * Public name (alternative display name)
   * @example "John D."
   */
  publicName?: string;

  /**
   * Profile picture metadata
   */
  profilePicture?: {
    path: string;
    width: number;
    height: number;
    isDefault: boolean;
  };

  /**
   * User timezone
   * @example "America/New_York"
   */
  timeZone?: string;

  /**
   * Whether user is external collaborator
   */
  isExternalCollaborator: boolean;

  /**
   * User type (known, unknown, anonymous)
   */
  type: 'known' | 'unknown' | 'anonymous';
}

/**
 * Cached user resolution to minimize API calls
 *
 * Storage: In-memory Map<string, CachedUser>
 * Lifetime: Service instance (cleared on restart)
 *
 * @example
 * ```typescript
 * {
 *   accountId: "557058:f58131cb-b67d-43c7-b30d-6b58d40bd077",
 *   displayName: "John Doe",
 *   cachedAt: 1699900000000
 * }
 * ```
 */
export interface CachedUser {
  /**
   * Confluence account ID
   * @example "557058:f58131cb-b67d-43c7-b30d-6b58d40bd077"
   */
  accountId: string;

  /**
   * Display name for reference
   * @example "John Doe"
   */
  displayName: string;

  /**
   * Timestamp when cached (milliseconds since epoch)
   * Used for statistics, not expiration
   * @example 1699900000000
   */
  cachedAt: number;
}

/**
 * Parameters for Confluence user search API call
 *
 * @example
 * ```typescript
 * {
 *   cql: 'user.fullname~"john doe"',
 *   limit: 10,
 *   start: 0
 * }
 * ```
 */
export interface UserSearchRequest {
  /**
   * CQL query for user search
   * @example "user.fullname~\"john doe\""
   */
  cql: string;

  /**
   * Maximum number of results to return
   * @default 10
   */
  limit?: number;

  /**
   * Starting offset for pagination
   * @default 0
   */
  start?: number;
}

/**
 * Response from Confluence user search API
 *
 * @example
 * ```typescript
 * {
 *   results: [{ accountId: "557058:...", displayName: "John Doe", ... }],
 *   start: 0,
 *   limit: 10,
 *   size: 1
 * }
 * ```
 */
export interface UserSearchResponse {
  /**
   * Array of matching users
   */
  results: ConfluenceUser[];

  /**
   * Starting offset of results
   */
  start: number;

  /**
   * Maximum results per page
   */
  limit: number;

  /**
   * Actual number of results returned
   */
  size: number;

  /**
   * Link metadata (expandable, pagination)
   */
  _links?: {
    base?: string;
    context?: string;
    self?: string;
  };
}

/**
 * Result of resolving a username to account ID
 *
 * @example
 * ```typescript
 * {
 *   username: "john.doe",
 *   accountId: "557058:f58131cb-b67d-43c7-b30d-6b58d40bd077",
 *   displayName: "John Doe",
 *   fromCache: true,
 *   distance: 0
 * }
 * ```
 */
export interface UserResolutionResult {
  /**
   * Original username queried
   * @example "john.doe"
   */
  username: string;

  /**
   * Resolved account ID (null if not found)
   * @example "557058:f58131cb-b67d-43c7-b30d-6b58d40bd077"
   */
  accountId: string | null;

  /**
   * Display name if found
   * @example "John Doe"
   */
  displayName?: string;

  /**
   * Whether result came from cache
   */
  fromCache: boolean;

  /**
   * Levenshtein distance from query to match (0 = exact)
   */
  distance: number;
}

/**
 * Track cache performance for monitoring
 *
 * @example
 * ```typescript
 * {
 *   size: 45,
 *   totalLookups: 100,
 *   hits: 82,
 *   misses: 18,
 *   hitRate: 82.0
 * }
 * ```
 */
export interface CacheStatistics {
  /**
   * Number of entries in cache
   */
  size: number;

  /**
   * Total cache lookups (hits + misses)
   */
  totalLookups: number;

  /**
   * Number of cache hits
   */
  hits: number;

  /**
   * Number of cache misses
   */
  misses: number;

  /**
   * Cache hit rate as percentage (0-100)
   * @example 85.5
   */
  hitRate: number;
}
