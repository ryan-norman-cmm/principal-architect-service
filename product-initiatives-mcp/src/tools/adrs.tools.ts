import {
  createCRUDTools,
  type McpToolDefinition,
} from '@principal-architect-service/mcp-tool-generator';
import {
  architectureDecisionRecordsSchema,
  minimalADRCreateSchema,
} from '@principal-architect-service/resource-schemas';
import { apiClient } from '../utils/api-client.js';
import { logger } from '../utils/logger.js';
import { handleToolError } from '../utils/error-handler.js';

// Lazy initialization of tools to avoid top-level await
let _toolsCache: McpToolDefinition[] | null = null;

async function getTools(): Promise<McpToolDefinition[]> {
  if (!_toolsCache) {
    const result = await createCRUDTools({
      resourceName: 'architecture_decision_records',
      schema: architectureDecisionRecordsSchema,
      createSchema: minimalADRCreateSchema,
    });
    _toolsCache = result.tools;
  }
  // Type guard - at this point _toolsCache is definitely not null
  if (!_toolsCache) {
    throw new Error('Failed to initialize tools');
  }
  return _toolsCache;
}

// Export synchronous array for immediate use (will be initialized by server startup)
export const adrsTools: McpToolDefinition[] = [];

// Initialize tools - must be called before server starts
export async function initializeADRsTools(): Promise<void> {
  adrsTools.length = 0; // Clear array
  adrsTools.push(...(await getTools()));

  // Add search tool
  adrsTools.push({
    name: 'search_architecture_decision_records',
    description:
      'Search ADRs by keyword in title, adrId, overview, problem statement, options, or decision outcome. Returns matching ADRs with optional relevance scores and snippets when withRelevance=true.',
    inputSchema: {
      type: 'object',
      properties: {
        keyword: {
          type: 'string',
          description: 'Keyword to search for in ADR content',
        },
        withRelevance: {
          type: 'boolean',
          description:
            'Include relevance scores and snippets in results (default: false)',
        },
      },
      required: ['keyword'],
    },
  });

  // Add publish to Confluence tool
  adrsTools.push({
    name: 'publish_architecture_decision_record',
    description:
      'Publish an ADR to an existing Confluence page. The ADR must have a confluencePageUrl field set. This will overwrite the existing page content with the formatted ADR.',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'The UUID of the ADR to publish',
        },
      },
      required: ['id'],
    },
  });
}

interface ToolCallArgs {
  [key: string]: unknown;
}

interface ADRSummary {
  id: string;
  adrId: string;
  title: string;
  status: string;
}

interface ADRSearchItem {
  adr?: {
    id: string;
    adrId: string;
    title: string;
    status: string;
  };
  id?: string;
  adrId?: string;
  title?: string;
  status?: string;
  relevanceScore?: number;
  snippet?: string;
}

interface ADRSearchResult {
  id: string;
  adrId: string;
  title: string;
  status: string;
  relevanceScore?: number;
  snippet?: string;
}

export async function handleADRsToolCall(name: string, args: ToolCallArgs) {
  try {
    logger.info(`Handling ADR tool call: ${name}`);

    switch (name) {
      case 'create_architecture_decision_records': {
        // Handle case where Claude Desktop wraps data in a "data" string field
        let payload = args;
        if ('data' in args && typeof args.data === 'string') {
          try {
            payload = JSON.parse(args.data as string);
            logger.info('Parsed stringified data from Claude Desktop');
          } catch {
            logger.warn('Failed to parse data field, using args as-is');
          }
        }

        const createResponse = await apiClient.post(
          '/architecture-decision-records',
          payload
        );
        logger.info('ADR created successfully');
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(createResponse.data, null, 2),
            },
          ],
        };
      }

      case 'list_architecture_decision_records': {
        const listResponse = await apiClient.get(
          '/architecture-decision-records'
        );
        logger.info(`Retrieved ${listResponse.data.length} ADRs`);

        // Return only ID and title for efficient listing
        const summaryList = listResponse.data.map((adr: ADRSummary) => ({
          id: adr.id,
          adrId: adr.adrId,
          title: adr.title,
          status: adr.status,
        }));

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(summaryList, null, 2),
            },
          ],
        };
      }

      case 'get_architecture_decision_records': {
        const { id } = args;
        if (typeof id !== 'string') {
          throw new Error('id must be a string');
        }
        const getResponse = await apiClient.get(
          `/architecture-decision-records/${id}`
        );
        logger.info(`Retrieved ADR: ${id}`);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(getResponse.data, null, 2),
            },
          ],
        };
      }

      case 'update_architecture_decision_records': {
        const { id, updates } = args as { id: string; updates: unknown };
        if (typeof id !== 'string') {
          throw new Error('id must be a string');
        }
        if (!updates) {
          throw new Error('updates parameter is required');
        }

        // Handle case where Claude Desktop wraps data in a "data" string field
        let payload = updates;
        if (
          typeof updates === 'object' &&
          updates !== null &&
          'data' in updates &&
          typeof (updates as Record<string, unknown>).data === 'string'
        ) {
          try {
            payload = JSON.parse(
              (updates as Record<string, unknown>).data as string
            );
            logger.info('Parsed stringified updates from Claude Desktop');
          } catch {
            logger.warn(
              'Failed to parse data field in updates, using updates as-is'
            );
          }
        }

        const updateResponse = await apiClient.patch(
          `/architecture-decision-records/${id}`,
          payload
        );
        logger.info(`Updated ADR: ${id}`);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(updateResponse.data, null, 2),
            },
          ],
        };
      }

      case 'search_architecture_decision_records': {
        const { keyword, withRelevance } = args;
        if (typeof keyword !== 'string') {
          throw new Error('keyword must be a string');
        }
        const searchUrl = `/architecture-decision-records/search?keyword=${encodeURIComponent(
          keyword
        )}${withRelevance === true ? '&withRelevance=true' : ''}`;
        const searchResponse = await apiClient.get(searchUrl);
        logger.info(`Searched ADRs with keyword: ${keyword}`);

        // Handle different response formats based on withRelevance parameter
        const summaryList = searchResponse.data.map((item: ADRSearchItem) => {
          // When withRelevance=true, API returns {adr, relevanceScore, snippet}
          // When withRelevance=false, API returns the ADR object directly
          const adr = item.adr || item;
          const result: ADRSearchResult = {
            id: adr.id as string,
            adrId: adr.adrId as string,
            title: adr.title as string,
            status: adr.status as string,
          };

          // Include relevance score and snippet if available
          if (item.relevanceScore !== undefined) {
            result.relevanceScore = item.relevanceScore;
          }
          if (item.snippet) {
            result.snippet = item.snippet;
          }

          return result;
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(summaryList, null, 2),
            },
          ],
        };
      }

      case 'delete_architecture_decision_records': {
        const { id } = args;
        if (typeof id !== 'string') {
          throw new Error('id must be a string');
        }
        await apiClient.delete(`/architecture-decision-records/${id}`);
        logger.info(`Deleted ADR: ${id}`);
        return {
          content: [
            {
              type: 'text',
              text: `Successfully deleted ADR with ID: ${id}`,
            },
          ],
        };
      }

      case 'publish_architecture_decision_record': {
        const { id } = args;
        if (typeof id !== 'string') {
          throw new Error('id must be a string');
        }
        const publishResponse = await apiClient.post(
          `/architecture-decision-records/${id}/publish-to-confluence`
        );
        logger.info(`Published ADR to Confluence: ${id}`);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(publishResponse.data, null, 2),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown ADR tool: ${name}`);
    }
  } catch (error) {
    return handleToolError(error);
  }
}
