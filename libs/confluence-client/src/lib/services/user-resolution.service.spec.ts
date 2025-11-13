import { describe, it, expect, beforeEach, vi } from 'vitest';
import { UserResolutionService } from './user-resolution.service';
import type { ConfluenceClientWrapper } from '../confluence-client';
import type { UserSearchResponse } from '../types/user-resolution.types';

describe('UserResolutionService', () => {
  let service: UserResolutionService;
  let mockConfluenceClient: ConfluenceClientWrapper;

  beforeEach(() => {
    // Mock ConfluenceClientWrapper
    mockConfluenceClient = {
      searchUsers: vi.fn(),
    } as unknown as ConfluenceClientWrapper;

    service = new UserResolutionService(mockConfluenceClient);
  });

  describe('resolveUser - Exact Match', () => {
    it('should resolve user with exact display name match', async () => {
      // Arrange
      const username = 'john.doe';
      const mockResponse: UserSearchResponse = {
        results: [
          {
            type: 'known',
            accountId: '557058:f58131cb-b67d-43c7-b30d-6b58d40bd077',
            accountType: 'atlassian',
            displayName: 'John Doe',
            email: 'john.doe@company.com',
            isExternalCollaborator: false,
          },
        ],
        start: 0,
        limit: 10,
        size: 1,
      };

      (
        mockConfluenceClient.searchUsers as ReturnType<typeof vi.fn>
      ).mockResolvedValueOnce(mockResponse);

      // Act
      const result = await service.resolveUser(username);

      // Assert
      expect(result).toBeDefined();
      expect(result?.accountId).toBe(
        '557058:f58131cb-b67d-43c7-b30d-6b58d40bd077'
      );
      expect(result?.displayName).toBe('John Doe');
      expect(result?.fromCache).toBe(false);
      expect(result?.distance).toBe(0);
      expect(result?.username).toBe('john.doe');

      // Verify searchUsers was called with correct CQL
      expect(mockConfluenceClient.searchUsers).toHaveBeenCalledWith({
        cql: 'user.fullname~"john doe"',
        limit: 10,
      });
    });

    it('should return null when no users match', async () => {
      // Arrange
      const username = 'nonexistent.user';
      const mockResponse: UserSearchResponse = {
        results: [],
        start: 0,
        limit: 10,
        size: 0,
      };

      (
        mockConfluenceClient.searchUsers as ReturnType<typeof vi.fn>
      ).mockResolvedValueOnce(mockResponse);

      // Act
      const result = await service.resolveUser(username);

      // Assert
      expect(result).toBeNull();
    });

    it('should normalize username before searching', async () => {
      // Arrange
      const username = '@John.Doe'; // With @ and different case
      const mockResponse: UserSearchResponse = {
        results: [
          {
            type: 'known',
            accountId: '557058:abc',
            accountType: 'atlassian',
            displayName: 'John Doe',
            email: 'john.doe@company.com',
            isExternalCollaborator: false,
          },
        ],
        start: 0,
        limit: 10,
        size: 1,
      };

      (
        mockConfluenceClient.searchUsers as ReturnType<typeof vi.fn>
      ).mockResolvedValueOnce(mockResponse);

      // Act
      await service.resolveUser(username);

      // Assert - should search with normalized name (no @, lowercase)
      expect(mockConfluenceClient.searchUsers).toHaveBeenCalledWith({
        cql: 'user.fullname~"john doe"',
        limit: 10,
      });
    });
  });

  describe('resolveUser - Fuzzy Matching', () => {
    it('should match user with Levenshtein distance 1 (typo)', async () => {
      // Arrange
      const username = 'jon.doe'; // Missing 'h' in john
      const mockResponse: UserSearchResponse = {
        results: [
          {
            type: 'known',
            accountId: '557058:abc',
            accountType: 'atlassian',
            displayName: 'John Doe',
            email: 'john.doe@company.com',
            isExternalCollaborator: false,
          },
        ],
        start: 0,
        limit: 10,
        size: 1,
      };

      (
        mockConfluenceClient.searchUsers as ReturnType<typeof vi.fn>
      ).mockResolvedValueOnce(mockResponse);

      // Act
      const result = await service.resolveUser(username);

      // Assert
      expect(result).toBeDefined();
      expect(result?.accountId).toBe('557058:abc');
      expect(result?.distance).toBe(1);
    });

    it('should match user with Levenshtein distance 2', async () => {
      // Arrange
      const username = 'jhn.do'; // Missing 'o' in john and 'e' in doe = distance 2
      const mockResponse: UserSearchResponse = {
        results: [
          {
            type: 'known',
            accountId: '557058:abc',
            accountType: 'atlassian',
            displayName: 'John Doe',
            email: 'john.doe@company.com',
            isExternalCollaborator: false,
          },
        ],
        start: 0,
        limit: 10,
        size: 1,
      };

      (
        mockConfluenceClient.searchUsers as ReturnType<typeof vi.fn>
      ).mockResolvedValueOnce(mockResponse);

      // Act
      const result = await service.resolveUser(username);

      // Assert
      expect(result).toBeDefined();
      expect(result?.accountId).toBe('557058:abc');
      expect(result?.distance).toBe(2);
    });

    it('should NOT match user with Levenshtein distance > 2', async () => {
      // Arrange
      const username = 'jndoe'; // Distance 3 from john.doe
      const mockResponse: UserSearchResponse = {
        results: [
          {
            type: 'known',
            accountId: '557058:abc',
            accountType: 'atlassian',
            displayName: 'John Doe',
            email: 'john.doe@company.com',
            isExternalCollaborator: false,
          },
        ],
        start: 0,
        limit: 10,
        size: 1,
      };

      (
        mockConfluenceClient.searchUsers as ReturnType<typeof vi.fn>
      ).mockResolvedValueOnce(mockResponse);

      // Act
      const result = await service.resolveUser(username);

      // Assert - should return null because distance > 2
      expect(result).toBeNull();
    });

    it('should choose closest match when multiple results', async () => {
      // Arrange
      const username = 'jon.doe'; // Distance 1 from John Doe
      const mockResponse: UserSearchResponse = {
        results: [
          {
            type: 'known',
            accountId: '557058:abc',
            accountType: 'atlassian',
            displayName: 'John Doe', // Distance 1
            email: 'john.doe@company.com',
            isExternalCollaborator: false,
          },
          {
            type: 'known',
            accountId: '557058:def',
            accountType: 'atlassian',
            displayName: 'Jonathan Doe', // Distance > 2
            email: 'jonathan.doe@company.com',
            isExternalCollaborator: false,
          },
        ],
        start: 0,
        limit: 10,
        size: 2,
      };

      (
        mockConfluenceClient.searchUsers as ReturnType<typeof vi.fn>
      ).mockResolvedValueOnce(mockResponse);

      // Act
      const result = await service.resolveUser(username);

      // Assert - should choose "John Doe" (distance 1)
      expect(result).toBeDefined();
      expect(result?.accountId).toBe('557058:abc');
      expect(result?.displayName).toBe('John Doe');
      expect(result?.distance).toBe(1);
    });
  });

  describe('Cache Functionality', () => {
    it('should cache successful user resolution', async () => {
      // Arrange
      const username = 'john.doe';
      const mockResponse: UserSearchResponse = {
        results: [
          {
            type: 'known',
            accountId: '557058:abc',
            accountType: 'atlassian',
            displayName: 'John Doe',
            email: 'john.doe@company.com',
            isExternalCollaborator: false,
          },
        ],
        start: 0,
        limit: 10,
        size: 1,
      };

      (
        mockConfluenceClient.searchUsers as ReturnType<typeof vi.fn>
      ).mockResolvedValueOnce(mockResponse);

      // Act - First call (cache miss)
      const result1 = await service.resolveUser(username);

      // Assert first call
      expect(result1?.fromCache).toBe(false);
      expect(mockConfluenceClient.searchUsers).toHaveBeenCalledTimes(1);

      // Act - Second call (cache hit)
      const result2 = await service.resolveUser(username);

      // Assert second call - should use cache
      expect(result2?.fromCache).toBe(true);
      expect(result2?.accountId).toBe(result1?.accountId);
      expect(mockConfluenceClient.searchUsers).toHaveBeenCalledTimes(1); // No additional API call
    });

    it('should return cache statistics', () => {
      // Act
      const stats = service.getCacheStats();

      // Assert
      expect(stats).toBeDefined();
      expect(stats.size).toBe(0);
      expect(stats.totalLookups).toBe(0);
      expect(stats.hits).toBe(0);
      expect(stats.misses).toBe(0);
      expect(stats.hitRate).toBe(0);
    });

    it('should clear cache', async () => {
      // Arrange
      const username = 'john.doe';
      const mockResponse: UserSearchResponse = {
        results: [
          {
            type: 'known',
            accountId: '557058:abc',
            accountType: 'atlassian',
            displayName: 'John Doe',
            email: 'john.doe@company.com',
            isExternalCollaborator: false,
          },
        ],
        start: 0,
        limit: 10,
        size: 1,
      };

      (
        mockConfluenceClient.searchUsers as ReturnType<typeof vi.fn>
      ).mockResolvedValue(mockResponse);

      // Act - Add to cache
      await service.resolveUser(username);
      expect(service.getCacheStats().size).toBe(1);

      // Clear cache
      service.clearCache();

      // Assert - cache should be empty
      expect(service.getCacheStats().size).toBe(0);

      // Next call should be cache miss
      const result = await service.resolveUser(username);
      expect(result?.fromCache).toBe(false);
    });
  });

  describe('resolveUsers - Batch Resolution', () => {
    it('should resolve multiple users efficiently', async () => {
      // Arrange
      const usernames = ['john.doe', 'jane.smith', 'bob.jones'];
      const mockResponses: UserSearchResponse[] = [
        {
          results: [
            {
              type: 'known',
              accountId: '557058:abc',
              accountType: 'atlassian',
              displayName: 'John Doe',
              email: 'john.doe@company.com',
              isExternalCollaborator: false,
            },
          ],
          start: 0,
          limit: 10,
          size: 1,
        },
        {
          results: [
            {
              type: 'known',
              accountId: '557058:def',
              accountType: 'atlassian',
              displayName: 'Jane Smith',
              email: 'jane.smith@company.com',
              isExternalCollaborator: false,
            },
          ],
          start: 0,
          limit: 10,
          size: 1,
        },
        {
          results: [
            {
              type: 'known',
              accountId: '557058:ghi',
              accountType: 'atlassian',
              displayName: 'Bob Jones',
              email: 'bob.jones@company.com',
              isExternalCollaborator: false,
            },
          ],
          start: 0,
          limit: 10,
          size: 1,
        },
      ];

      (mockConfluenceClient.searchUsers as ReturnType<typeof vi.fn>)
        .mockResolvedValueOnce(mockResponses[0])
        .mockResolvedValueOnce(mockResponses[1])
        .mockResolvedValueOnce(mockResponses[2]);

      // Act
      const results = await service.resolveUsers(usernames);

      // Assert
      expect(results.size).toBe(3);
      expect(results.get('john.doe')?.accountId).toBe('557058:abc');
      expect(results.get('jane.smith')?.accountId).toBe('557058:def');
      expect(results.get('bob.jones')?.accountId).toBe('557058:ghi');
    });

    it('should handle mixed cache hits and misses', async () => {
      // Arrange
      const username1 = 'john.doe';
      const username2 = 'jane.smith';

      const mockResponse1: UserSearchResponse = {
        results: [
          {
            type: 'known',
            accountId: '557058:abc',
            accountType: 'atlassian',
            displayName: 'John Doe',
            email: 'john.doe@company.com',
            isExternalCollaborator: false,
          },
        ],
        start: 0,
        limit: 10,
        size: 1,
      };

      const mockResponse2: UserSearchResponse = {
        results: [
          {
            type: 'known',
            accountId: '557058:def',
            accountType: 'atlassian',
            displayName: 'Jane Smith',
            email: 'jane.smith@company.com',
            isExternalCollaborator: false,
          },
        ],
        start: 0,
        limit: 10,
        size: 1,
      };

      (mockConfluenceClient.searchUsers as ReturnType<typeof vi.fn>)
        .mockResolvedValueOnce(mockResponse1)
        .mockResolvedValueOnce(mockResponse2);

      // Act - First call: add john.doe to cache
      await service.resolveUser(username1);

      // Act - Batch call: john.doe from cache, jane.smith from API
      const results = await service.resolveUsers([username1, username2]);

      // Assert
      expect(results.size).toBe(2);
      expect(results.get(username1)?.fromCache).toBe(true);
      expect(results.get(username2)?.fromCache).toBe(false);

      // Should only call API once for jane.smith (john.doe was cached)
      expect(mockConfluenceClient.searchUsers).toHaveBeenCalledTimes(2);
    });

    it('should handle usernames with no matches in batch', async () => {
      // Arrange
      const usernames = ['john.doe', 'nonexistent'];

      const mockResponse1: UserSearchResponse = {
        results: [
          {
            type: 'known',
            accountId: '557058:abc',
            accountType: 'atlassian',
            displayName: 'John Doe',
            email: 'john.doe@company.com',
            isExternalCollaborator: false,
          },
        ],
        start: 0,
        limit: 10,
        size: 1,
      };

      const mockResponse2: UserSearchResponse = {
        results: [],
        start: 0,
        limit: 10,
        size: 0,
      };

      (mockConfluenceClient.searchUsers as ReturnType<typeof vi.fn>)
        .mockResolvedValueOnce(mockResponse1)
        .mockResolvedValueOnce(mockResponse2);

      // Act
      const results = await service.resolveUsers(usernames);

      // Assert
      expect(results.size).toBe(2);
      expect(results.get('john.doe')?.accountId).toBe('557058:abc');
      expect(results.get('nonexistent')).toBeNull();
    });
  });
});
