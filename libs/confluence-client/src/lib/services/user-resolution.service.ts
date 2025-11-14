import { distance } from 'fastest-levenshtein';
import type { ConfluenceClientWrapper } from '../confluence-client';
import type {
  UserResolutionResult,
  CachedUser,
  CacheStatistics,
} from '../types/user-resolution.types';

/**
 * Service for resolving usernames to Confluence account IDs
 *
 * Features:
 * - Fuzzy matching using Levenshtein distance (threshold ≤ 2)
 * - In-memory caching for performance
 * - Batch resolution support
 * - Cache statistics tracking
 *
 * @example
 * ```typescript
 * const service = new UserResolutionService(confluenceClient);
 * const result = await service.resolveUser('john.doe');
 * // { accountId: '557058:...', displayName: 'John Doe', distance: 0 }
 * ```
 */
export class UserResolutionService {
  private cache: Map<string, CachedUser | null> = new Map();
  private stats = {
    hits: 0,
    misses: 0,
    totalLookups: 0,
  };

  private readonly LEVENSHTEIN_THRESHOLD = 2;

  constructor(private confluenceClient: ConfluenceClientWrapper) {}

  /**
   * Resolve a single username to Confluence account ID
   *
   * Process:
   * 1. Normalize username (lowercase, remove @)
   * 2. Check cache
   * 3. If cache miss, search Confluence API
   * 4. Apply Levenshtein matching (distance ≤ 2)
   * 5. Cache result
   *
   * @param username - Username to resolve (e.g., "john.doe" or "@john.doe")
   * @returns UserResolutionResult or null if no match
   */
  async resolveUser(
    username: string
  ): Promise<(UserResolutionResult & { accountId: string }) | null> {
    const normalized = this.normalizeUsername(username);
    this.stats.totalLookups++;

    // Check cache
    const cached = this.cache.get(normalized);
    if (cached !== undefined) {
      this.stats.hits++;
      if (cached === null) {
        return null;
      }
      return {
        username: normalized,
        accountId: cached.accountId,
        displayName: cached.displayName,
        fromCache: true,
        distance: 0,
      };
    }

    // Cache miss - query API
    this.stats.misses++;

    const searchName = this.usernameToSearchName(normalized);
    const response = await this.confluenceClient.searchUsers({
      cql: `user.fullname~"${searchName}"`,
      limit: 10,
    });

    if (response.results.length === 0) {
      // Cache null result
      this.cache.set(normalized, null);
      return null;
    }

    // Find best match using Levenshtein distance
    const bestMatch = this.findBestMatch(normalized, response.results);

    if (!bestMatch || bestMatch.distance > this.LEVENSHTEIN_THRESHOLD) {
      // No acceptable match
      this.cache.set(normalized, null);
      return null;
    }

    // Cache successful resolution
    const cachedUser: CachedUser = {
      accountId: bestMatch.accountId,
      displayName: bestMatch.displayName,
      cachedAt: Date.now(),
    };
    this.cache.set(normalized, cachedUser);

    return {
      username: normalized,
      accountId: bestMatch.accountId,
      displayName: bestMatch.displayName,
      fromCache: false,
      distance: bestMatch.distance,
    };
  }

  /**
   * Resolve multiple usernames to account IDs efficiently
   *
   * Uses cache for known users, only queries API for cache misses.
   * Processes in parallel for performance.
   *
   * @param usernames - Array of usernames to resolve
   * @returns Map of username → UserResolutionResult (or null)
   */
  async resolveUsers(
    usernames: string[]
  ): Promise<Map<string, UserResolutionResult | null>> {
    const results = new Map<string, UserResolutionResult | null>();

    // Resolve all users (cache hits will be fast)
    const promises = usernames.map(async username => {
      const result = await this.resolveUser(username);
      results.set(this.normalizeUsername(username), result);
    });

    await Promise.all(promises);

    return results;
  }

  /**
   * Clear all cached user resolutions
   */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * Get cache performance statistics
   */
  getCacheStats(): CacheStatistics {
    return {
      size: this.cache.size,
      totalLookups: this.stats.totalLookups,
      hits: this.stats.hits,
      misses: this.stats.misses,
      hitRate:
        this.stats.totalLookups > 0
          ? (this.stats.hits / this.stats.totalLookups) * 100
          : 0,
    };
  }

  /**
   * Normalize username for consistent comparison
   *
   * - Remove @ prefix
   * - Trim whitespace
   * - Convert to lowercase
   *
   * @param username - Raw username
   * @returns Normalized username
   *
   * @example
   * normalizeUsername("@John.Doe") → "john.doe"
   */
  private normalizeUsername(username: string): string {
    return username.trim().replace(/^@/, '').toLowerCase();
  }

  /**
   * Convert username to search-friendly format
   *
   * Replaces dots and dashes with spaces for CQL search.
   *
   * @param username - Normalized username
   * @returns Search name
   *
   * @example
   * usernameToSearchName("john.doe") → "john doe"
   */
  private usernameToSearchName(username: string): string {
    return username.replace(/[.-]/g, ' ');
  }

  /**
   * Find best matching user from search results using Levenshtein distance
   *
   * @param targetUsername - Normalized target username
   * @param candidates - Search result candidates
   * @returns Best match with distance, or null
   */
  private findBestMatch(
    targetUsername: string,
    candidates: Array<{
      accountId: string;
      displayName: string;
      email?: string | null;
    }>
  ): { accountId: string; displayName: string; distance: number } | null {
    let bestMatch: {
      accountId: string;
      displayName: string;
      distance: number;
    } | null = null;
    let minDistance = Infinity;

    for (const candidate of candidates) {
      // Skip candidates with no display name
      if (!candidate.displayName) continue;

      // Compare against normalized display name
      const candidateUsername = this.normalizeUsername(
        candidate.displayName.replace(/\s+/g, '.')
      );

      const dist = distance(targetUsername, candidateUsername);

      if (dist < minDistance) {
        minDistance = dist;
        bestMatch = {
          accountId: candidate.accountId,
          displayName: candidate.displayName,
          distance: dist,
        };
      }
    }

    return bestMatch;
  }
}
