import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ConfluenceClientWrapper } from './confluence-client';
import type { ConfluenceConfig } from './types/confluence.types';

describe('ConfluenceClientWrapper - User Search', () => {
  let client: ConfluenceClientWrapper;
  let mockConfig: ConfluenceConfig;

  beforeEach(() => {
    mockConfig = {
      baseUrl: 'https://test.atlassian.net',
      email: 'test@example.com',
      apiToken: 'test-token',
      spaceKey: 'TEST',
      parentPageId: '123456',
    };

    client = new ConfluenceClientWrapper(mockConfig);

    // Reset fetch mock
    global.fetch = vi.fn();
  });

  describe('searchUsers', () => {
    it('should search users by display name with CQL', async () => {
      const mockResponse = {
        results: [
          {
            user: {
              type: 'known',
              accountId: '557058:f58131cb-b67d-43c7-b30d-6b58d40bd077',
              accountType: 'atlassian',
              displayName: 'John Doe',
              email: 'john.doe@company.com',
              isExternalCollaborator: false,
            },
          },
        ],
        start: 0,
        limit: 10,
        size: 1,
      };

      (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      const result = await client.searchUsers({
        cql: 'user.fullname~"john doe"',
        limit: 10,
      });

      expect(result.results).toHaveLength(1);
      expect(result.results[0].accountId).toBe(
        '557058:f58131cb-b67d-43c7-b30d-6b58d40bd077'
      );
      expect(result.results[0].displayName).toBe('John Doe');
      expect(result.size).toBe(1);

      // Verify API call
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/search/user?cql='),
        expect.objectContaining({
          method: 'GET',
          headers: expect.objectContaining({
            Accept: 'application/json',
          }),
        })
      );
    });

    it('should encode CQL query properly', async () => {
      (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          results: [],
          start: 0,
          limit: 10,
          size: 0,
        }),
      } as Response);

      await client.searchUsers({
        cql: 'user.fullname~"john doe"',
      });

      const callUrl = (global.fetch as ReturnType<typeof vi.fn>).mock
        .calls[0][0] as string;
      expect(callUrl).toContain(encodeURIComponent('user.fullname~"john doe"'));
    });

    it('should use default limit of 10 when not provided', async () => {
      (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          results: [],
          start: 0,
          limit: 10,
          size: 0,
        }),
      } as Response);

      await client.searchUsers({
        cql: 'user.fullname~"test"',
      });

      const callUrl = (global.fetch as ReturnType<typeof vi.fn>).mock
        .calls[0][0] as string;
      expect(callUrl).toContain('limit=10');
    });

    it('should use custom limit when provided', async () => {
      (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          results: [],
          start: 0,
          limit: 25,
          size: 0,
        }),
      } as Response);

      await client.searchUsers({
        cql: 'user.fullname~"test"',
        limit: 25,
      });

      const callUrl = (global.fetch as ReturnType<typeof vi.fn>).mock
        .calls[0][0] as string;
      expect(callUrl).toContain('limit=25');
    });

    it('should handle pagination with start parameter', async () => {
      (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          results: [],
          start: 10,
          limit: 10,
          size: 0,
        }),
      } as Response);

      await client.searchUsers({
        cql: 'user.fullname~"test"',
        start: 10,
      });

      const callUrl = (global.fetch as ReturnType<typeof vi.fn>).mock
        .calls[0][0] as string;
      expect(callUrl).toContain('start=10');
    });

    it('should handle rate limiting (429) with Retry-After header', async () => {
      const mockHeaders = new Headers();
      mockHeaders.set('Retry-After', '30');

      (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: false,
        status: 429,
        headers: mockHeaders,
        text: async () => 'Rate limit exceeded',
      } as Response);

      await expect(
        client.searchUsers({
          cql: 'user.fullname~"test"',
        })
      ).rejects.toThrow('Rate limit exceeded. Retry after 30 seconds');
    });

    it('should handle 401 authentication errors', async () => {
      (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: false,
        status: 401,
        text: async () => 'Authentication failed',
      } as Response);

      await expect(
        client.searchUsers({
          cql: 'user.fullname~"test"',
        })
      ).rejects.toThrow('HTTP 401: Authentication failed');
    });

    it('should handle 400 invalid CQL errors', async () => {
      (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: false,
        status: 400,
        text: async () => 'Invalid CQL query',
      } as Response);

      await expect(
        client.searchUsers({
          cql: 'invalid cql',
        })
      ).rejects.toThrow('HTTP 400: Invalid CQL query');
    });

    it('should return empty results when no users match', async () => {
      (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          results: [],
          start: 0,
          limit: 10,
          size: 0,
        }),
      } as Response);

      const result = await client.searchUsers({
        cql: 'user.fullname~"nonexistent"',
      });

      expect(result.results).toHaveLength(0);
      expect(result.size).toBe(0);
    });

    it('should handle multiple users in response', async () => {
      const mockResponse = {
        results: [
          {
            user: {
              type: 'known',
              accountId: '557058:abc',
              accountType: 'atlassian',
              displayName: 'John Doe',
              email: 'john.doe@company.com',
              isExternalCollaborator: false,
            },
          },
          {
            user: {
              type: 'known',
              accountId: '557058:def',
              accountType: 'atlassian',
              displayName: 'John Smith',
              email: null,
              isExternalCollaborator: false,
            },
          },
        ],
        start: 0,
        limit: 10,
        size: 2,
      };

      (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      const result = await client.searchUsers({
        cql: 'user.fullname~"john"',
      });

      expect(result.results).toHaveLength(2);
      expect(result.results[0].displayName).toBe('John Doe');
      expect(result.results[1].displayName).toBe('John Smith');
      expect(result.results[1].email).toBeNull();
    });

    it('should include _links in response when present', async () => {
      const mockResponse = {
        results: [],
        start: 0,
        limit: 10,
        size: 0,
        _links: {
          base: 'https://test.atlassian.net/wiki',
          context: '/wiki',
          self: '/wiki/rest/api/search/user',
        },
      };

      (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      const result = await client.searchUsers({
        cql: 'user.fullname~"test"',
      });

      expect(result._links).toBeDefined();
      expect(result._links?.base).toBe('https://test.atlassian.net/wiki');
    });
  });
});
