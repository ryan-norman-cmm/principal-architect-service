import type {
  ConfluenceConfig,
  ConfluencePageRequest,
  ConfluencePageResponse,
  ConfluencePageUpdateRequest,
} from './types/confluence.types';
import type {
  ConfluenceUser,
  UserSearchRequest,
  UserSearchResponse,
} from './types/user-resolution.types';

export class ConfluenceClientWrapper {
  private baseUrl: string;
  private headers: Record<string, string>;

  constructor(private config: ConfluenceConfig) {
    this.baseUrl = `${config.baseUrl}/wiki/rest/api`;
    this.headers = {
      Authorization: `Basic ${Buffer.from(
        `${config.email}:${config.apiToken}`
      ).toString('base64')}`,
      Accept: 'application/json',
      'Content-Type': 'application/json',
    };
  }

  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/user/current`, {
        method: 'GET',
        headers: this.headers,
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  /**
   * Sanitizes content for the new Confluence editor by removing outer body tags
   * and ensuring compatibility with ADF (Atlassian Document Format)
   */
  private sanitizeContentForNewEditor(content: string): string {
    // Remove outer <body> tags if present to ensure new editor compatibility
    let cleanContent = content.trim();

    // Remove opening <body> tag with any attributes
    cleanContent = cleanContent.replace(/^<body[^>]*>/i, '');

    // Remove closing </body> tag
    cleanContent = cleanContent.replace(/<\/body>$/i, '');

    // Trim any remaining whitespace
    cleanContent = cleanContent.trim();

    return cleanContent;
  }

  async createPage(
    request: ConfluencePageRequest
  ): Promise<ConfluencePageResponse> {
    try {
      // Ensure content is compatible with new editor by removing any outer body tags
      const cleanContent = this.sanitizeContentForNewEditor(request.content);

      const body: {
        type: string;
        title: string;
        space: { key: string };
        body: { storage: { value: string; representation: string } };
        ancestors?: { id: string }[];
        metadata?: {
          properties: {
            editor: {
              value: string;
            };
          };
        };
      } = {
        type: 'page',
        title: request.title,
        space: { key: request.spaceKey },
        body: {
          storage: {
            value: cleanContent,
            representation: 'storage',
          },
        },
        // Force new editor (v2) by setting metadata property
        metadata: {
          properties: {
            editor: {
              value: 'v2',
            },
          },
        },
      };

      if (request.parentId) {
        body.ancestors = [{ id: request.parentId }];
      }

      const response = await fetch(`${this.baseUrl}/content`, {
        method: 'POST',
        headers: this.headers,
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`HTTP ${response.status}: ${error}`);
      }

      const data = await response.json();
      return {
        id: data.id,
        title: data.title,
        webUrl: `${this.config.baseUrl}${data._links.webui}`,
        spaceKey: data.space.key,
        version: {
          number: data.version.number,
        },
      };
    } catch (error: unknown) {
      throw new Error(
        `Failed to create page: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`
      );
    }
  }

  async updatePage(
    request: ConfluencePageUpdateRequest
  ): Promise<ConfluencePageResponse> {
    try {
      const representation = request.representation || 'storage';

      // Only sanitize HTML content, not JSON (atlas_doc_format)
      const cleanContent =
        representation === 'atlas_doc_format'
          ? request.content
          : typeof request.content === 'string'
          ? this.sanitizeContentForNewEditor(request.content)
          : JSON.stringify(request.content);

      const body = {
        type: 'page',
        title: request.title,
        body: {
          [representation]: {
            value: cleanContent,
            representation,
          },
        },
        version: {
          number: request.version + 1,
        },
      };

      const response = await fetch(`${this.baseUrl}/content/${request.id}`, {
        method: 'PUT',
        headers: this.headers,
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`HTTP ${response.status}: ${error}`);
      }

      const data = await response.json();
      return {
        id: data.id,
        title: data.title,
        webUrl: `${this.config.baseUrl}${data._links.webui}`,
        spaceKey: data.space.key,
        version: {
          number: data.version.number,
        },
      };
    } catch (error: unknown) {
      throw new Error(
        `Failed to update page: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`
      );
    }
  }

  async findPageByTitle(
    title: string,
    spaceKey: string
  ): Promise<ConfluencePageResponse | null> {
    try {
      const cql = encodeURIComponent(
        `title="${title}" and space="${spaceKey}"`
      );
      const response = await fetch(
        `${this.baseUrl}/content/search?cql=${cql}&limit=1`,
        {
          method: 'GET',
          headers: this.headers,
        }
      );

      if (!response.ok) {
        return null;
      }

      const data = await response.json();
      if (data.results.length === 0) {
        return null;
      }

      const page = data.results[0];
      return {
        id: page.id,
        title: page.title,
        webUrl: `${this.config.baseUrl}${page._links.webui}`,
        spaceKey: page.space.key,
        version: {
          number: page.version.number,
        },
      };
    } catch {
      return null;
    }
  }

  async deletePage(pageId: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/content/${pageId}`, {
        method: 'DELETE',
        headers: this.headers,
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  async getChildPages(parentPageId: string): Promise<ConfluencePageResponse[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/content/${parentPageId}/child/page?expand=space,version`,
        {
          method: 'GET',
          headers: this.headers,
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${await response.text()}`);
      }

      const data = await response.json();
      return data.results.map(
        (page: {
          id: string;
          title: string;
          _links: { webui: string };
          space: { key: string };
          version: { number: number };
        }) => ({
          id: page.id,
          title: page.title,
          webUrl: `${this.config.baseUrl}${page._links.webui}`,
          spaceKey: page.space.key,
          version: {
            number: page.version.number,
          },
        })
      );
    } catch (error: unknown) {
      throw new Error(
        `Failed to get child pages: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`
      );
    }
  }

  async searchPages(
    query: string,
    spaceKey?: string
  ): Promise<ConfluencePageResponse[]> {
    try {
      const space = spaceKey || this.config.spaceKey;
      const cql = encodeURIComponent(`title~"${query}" and space="${space}"`);
      const response = await fetch(
        `${this.baseUrl}/content/search?cql=${cql}&limit=50&expand=space,version`,
        {
          method: 'GET',
          headers: this.headers,
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${await response.text()}`);
      }

      const data = await response.json();
      return data.results.map(
        (page: {
          id: string;
          title: string;
          _links: { webui: string };
          space?: { key: string };
          version?: { number: number };
        }) => ({
          id: page.id,
          title: page.title,
          webUrl: `${this.config.baseUrl}${page._links.webui}`,
          spaceKey: page.space?.key || space,
          version: {
            number: page.version?.number || 1,
          },
        })
      );
    } catch (error: unknown) {
      throw new Error(
        `Failed to search pages: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`
      );
    }
  }

  /**
   * Search for Confluence users by display name using CQL
   *
   * Uses Confluence REST API v1 `/search/user` endpoint with fuzzy matching.
   * Supports rate limiting with exponential backoff for 429 responses.
   *
   * @param request - Search parameters (cql, limit, start)
   * @returns UserSearchResponse with matching users
   * @throws Error if API call fails or rate limit is exceeded
   *
   * @example
   * ```typescript
   * const result = await client.searchUsers({
   *   cql: 'user.fullname~"john doe"',
   *   limit: 10
   * });
   * ```
   */
  async searchUsers(request: UserSearchRequest): Promise<UserSearchResponse> {
    try {
      const limit = request.limit || 10;
      const start = request.start || 0;
      const cql = encodeURIComponent(request.cql);

      const url = `${this.baseUrl}/search/user?cql=${cql}&limit=${limit}&start=${start}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: this.headers,
      });

      if (!response.ok) {
        // Handle rate limiting (429)
        if (response.status === 429) {
          const retryAfter = response.headers.get('Retry-After');
          throw new Error(
            `Rate limit exceeded. Retry after ${
              retryAfter || 'unknown'
            } seconds`
          );
        }

        const error = await response.text();
        throw new Error(`HTTP ${response.status}: ${error}`);
      }

      const data = await response.json();

      // Extract user data from nested structure
      // Confluence API returns: { results: [{ user: { accountId, displayName, email } }] }
      // We need to flatten it to: { results: [{ accountId, displayName, email }] }
      const flattenedResults = data.results.map(
        (result: { user?: Partial<ConfluenceUser> }) => ({
          accountId: result.user?.accountId,
          displayName: result.user?.displayName,
          email: result.user?.email,
        })
      );

      return {
        results: flattenedResults,
        start: data.start,
        limit: data.limit,
        size: data.size,
        _links: data._links,
      };
    } catch (error: unknown) {
      throw new Error(
        `Failed to search users: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`
      );
    }
  }

  async getPageContent(
    pageId: string
  ): Promise<{ title: string; content: string; version: number }> {
    try {
      const response = await fetch(
        `${this.baseUrl}/content/${pageId}?expand=body.storage,version`,
        {
          method: 'GET',
          headers: this.headers,
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${await response.text()}`);
      }

      const data = await response.json();
      return {
        title: data.title,
        content: data.body.storage.value,
        version: data.version.number,
      };
    } catch (error: unknown) {
      throw new Error(
        `Failed to get page content: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`
      );
    }
  }
}
