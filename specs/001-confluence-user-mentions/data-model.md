# Data Model: Confluence User Mention Linking

**Feature**: 001-confluence-user-mentions
**Date**: 2025-11-13
**Purpose**: Define data structures for user mention resolution

## Overview

This feature introduces no persistent data models - all data structures are runtime/in-memory only. The key entities are used for processing user mentions during ADR publishing.

---

## Entity Definitions

### 1. UserMention (Conceptual)

**Purpose**: Represents a detected mention in ADR text

**Lifecycle**: Created during mention extraction, used during resolution, discarded after publishing

**TypeScript Interface**:

```typescript
interface UserMention {
  /**
   * Original text as it appeared in the ADR
   * @example "@john.doe"
   */
  originalText: string;

  /**
   * Normalized username (@ prefix removed, trimmed)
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
```

**Example Instance**:

```typescript
{
  originalText: "@john.doe",
  normalizedText: "john.doe",
  resolvedAccountId: "557058:f58131cb-b67d-43c7-b30d-6b58d40bd077",
  displayName: "John Doe",
  matchConfidence: 100
}
```

---

### 2. ConfluenceUser (API Response)

**Purpose**: Represents a Confluence user from API search results

**Source**: Confluence REST API `/search/user` response

**TypeScript Interface**:

```typescript
interface ConfluenceUser {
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
```

**Example API Response**:

```json
{
  "results": [
    {
      "type": "known",
      "accountId": "557058:f58131cb-b67d-43c7-b30d-6b58d40bd077",
      "accountType": "atlassian",
      "email": "john.doe@company.com",
      "displayName": "John Doe",
      "publicName": "John Doe",
      "timeZone": "America/New_York",
      "isExternalCollaborator": false
    }
  ]
}
```

---

### 3. CachedUser (In-Memory)

**Purpose**: Cached user resolution to minimize API calls

**Storage**: In-memory Map<string, CachedUser>

**Lifetime**: Service instance (cleared on restart)

**TypeScript Interface**:

```typescript
interface CachedUser {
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
```

**Cache Structure**:

```typescript
class UserResolutionCache {
  // Map username (normalized) to cached user
  private cache: Map<string, CachedUser> = new Map();

  // Cache statistics
  private stats = {
    hits: 0,
    misses: 0,
    totalLookups: 0,
  };
}
```

**Example Cache Entry**:

```typescript
cache.set('john.doe', {
  accountId: '557058:f58131cb-b67d-43c7-b30d-6b58d40bd077',
  displayName: 'John Doe',
  cachedAt: 1699900000000,
});
```

**Memory Footprint**:

- Per entry: ~200 bytes (accountId + displayName + metadata)
- 100 users: ~20 KB
- 1000 users: ~200 KB (acceptable for in-memory)

---

### 4. UserSearchRequest (API Input)

**Purpose**: Parameters for Confluence user search API call

**TypeScript Interface**:

```typescript
interface UserSearchRequest {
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
```

**Example**:

```typescript
{
  cql: 'user.fullname~"john doe"',
  limit: 10,
  start: 0
}
```

---

### 5. UserSearchResponse (API Output)

**Purpose**: Response from Confluence user search API

**TypeScript Interface**:

```typescript
interface UserSearchResponse {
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
```

---

### 6. UserResolutionResult (Service Output)

**Purpose**: Result of resolving a username to account ID

**TypeScript Interface**:

```typescript
interface UserResolutionResult {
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
```

---

### 7. CacheStatistics (Service Metrics)

**Purpose**: Track cache performance for monitoring

**TypeScript Interface**:

```typescript
interface CacheStatistics {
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
```

**Example**:

```typescript
{
  size: 45,
  totalLookups: 100,
  hits: 82,
  misses: 18,
  hitRate: 82.0
}
```

---

## Data Flow

```
┌─────────────────┐
│   ADR Document  │
│  (with mentions)│
└────────┬────────┘
         │
         ▼
┌─────────────────────────┐
│  Extract Mentions       │
│  (@john.doe, @jane..)   │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│  Check Cache            │
│  Map<string, Cached>    │
└────────┬────────────────┘
         │
         ├─── Cache Hit ──────┐
         │                    │
         ▼                    ▼
   ┌──────────┐         ┌──────────┐
   │Cache Miss│         │  Return  │
   └────┬─────┘         │accountId │
        │               └──────────┘
        ▼
┌─────────────────┐
│Confluence API   │
│User Search      │
└────────┬────────┘
         │
         ▼
┌─────────────────────────┐
│ Levenshtein Matching    │
│ (distance ≤ 2)          │
└────────┬────────────────┘
         │
         ├─── Match ─────────┐
         │                   │
         ▼                   ▼
   ┌──────────┐       ┌──────────┐
   │No Match  │       │Cache +   │
   │(null)    │       │Return ID │
   └──────────┘       └─────┬────┘
         │                  │
         └──────────────────┘
                  │
                  ▼
         ┌─────────────────┐
         │  ADF Generation │
         │  (mention nodes)│
         └─────────────────┘
```

---

## No Persistent Storage

This feature intentionally avoids persistent storage:

**Why no database?**

- Usernames → accountIds mapping changes rarely
- Confluence is source of truth
- Cache invalidation complexity outweighs benefits
- Per-service-instance cache is sufficient

**Why no Redis?**

- Adds infrastructure dependency
- Over-engineering for use case
- In-memory cache performs better (< 1ms vs ~10ms)

**Why no file-based storage?**

- Synchronization issues (stale data)
- File I/O overhead
- No clear invalidation strategy

---

## Type Exports

**All types exported from**:

```
libs/confluence-client/src/lib/types/user-resolution.types.ts
```

**Used by**:

- `UserResolutionService`
- `TextWithMentionsParser`
- `ADRToADFMapper`
- Tests

---

## Validation Rules

**Username normalization**:

```typescript
function normalizeUsername(input: string): string {
  return input
    .trim() // Remove whitespace
    .replace(/^@/, '') // Remove @ prefix
    .toLowerCase(); // Lowercase for comparison
}
```

**Levenshtein threshold**:

```typescript
function isAcceptableMatch(distance: number): boolean {
  return distance <= 2; // 0=exact, 1=typo, 2=variation
}
```

**Account ID format**:

```regex
/^\d+:[a-f0-9-]+$/i
// Examples:
// "557058:f58131cb-b67d-43c7-b30d-6b58d40bd077" ✓
// "invalid-id" ✗
```

---

## Summary

| Entity               | Persistence | Lifetime         | Purpose                         |
| -------------------- | ----------- | ---------------- | ------------------------------- |
| UserMention          | None        | Request          | Detected mention representation |
| ConfluenceUser       | None        | API Response     | Confluence user from search     |
| CachedUser           | In-Memory   | Service Instance | Cached resolution result        |
| UserSearchRequest    | None        | API Call         | Search parameters               |
| UserSearchResponse   | None        | API Response     | Search results                  |
| UserResolutionResult | None        | Return Value     | Resolution outcome              |
| CacheStatistics      | In-Memory   | Service Instance | Performance metrics             |

All entities are runtime-only with no persistent storage required.
