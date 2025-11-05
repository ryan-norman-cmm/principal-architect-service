import {
  createCRUDTools,
  type McpToolDefinition,
} from '@principal-architect-service/mcp-tool-generator';
import {
  initiativeReleasesSchema,
  minimalInitiativeReleasesCreateSchema,
} from '@principal-architect-service/resource-schemas';
import { apiClient } from '../utils/api-client.js';
import { logger } from '../utils/logger.js';
import { handleToolError } from '../utils/error-handler.js';

// Lazy initialization of tools to avoid top-level await
let _toolsCache: McpToolDefinition[] | null = null;

async function getTools(): Promise<McpToolDefinition[]> {
  if (!_toolsCache) {
    const result = await createCRUDTools({
      resourceName: 'initiative_releases',
      schema: initiativeReleasesSchema,
      createSchema: minimalInitiativeReleasesCreateSchema,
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
export const initiativeReleasesTools: McpToolDefinition[] = [];

// Initialize tools - must be called before server starts
export async function initializeInitiativeReleasesTools(): Promise<void> {
  initiativeReleasesTools.length = 0; // Clear array
  initiativeReleasesTools.push(...(await getTools()));

  // Add publish tool
  initiativeReleasesTools.push({
    name: 'publish_initiative_releases',
    description:
      'Publish an initiative release document to an existing Confluence page. The initiative release must have a confluencePageUrl set (use update_initiative_releases with confluencePageUrl field first). This will overwrite the existing page content with the formatted initiative release document.',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'The UUID of the initiative release to publish',
        },
      },
      required: ['id'],
    },
  });
}

interface ToolCallArgs {
  [key: string]: unknown;
}

export async function handleInitiativeReleasesToolCall(
  name: string,
  args: ToolCallArgs
) {
  try {
    logger.info(`Handling tool call: ${name}`);

    switch (name) {
      case 'create_initiative_releases': {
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
          '/initiative-releases',
          payload
        );
        logger.info('Initiative release created successfully');
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(createResponse.data, null, 2),
            },
          ],
        };
      }

      case 'list_initiative_releases': {
        const listResponse = await apiClient.get('/initiative-releases');
        logger.info(
          `Listed ${listResponse.data.length || 0} initiative releases`
        );
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(listResponse.data, null, 2),
            },
          ],
        };
      }

      case 'get_initiative_releases': {
        const { id } = args as { id: string };
        if (!id) {
          throw new Error('id parameter is required');
        }
        const getResponse = await apiClient.get(`/initiative-releases/${id}`);
        logger.info(`Retrieved initiative release: ${id}`);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(getResponse.data, null, 2),
            },
          ],
        };
      }

      case 'update_initiative_releases': {
        const { id, updates } = args as { id: string; updates: unknown };
        if (!id) {
          throw new Error('id parameter is required');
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
          `/initiative-releases/${id}`,
          payload
        );
        logger.info(`Updated initiative release: ${id}`);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(updateResponse.data, null, 2),
            },
          ],
        };
      }

      case 'publish_initiative_releases': {
        const { id } = args as { id: string };
        if (!id) {
          throw new Error('id parameter is required');
        }
        const publishResponse = await apiClient.post(
          `/initiative-releases/${id}/publish`
        );
        logger.info(`Published initiative release: ${id}`);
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
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error: unknown) {
    logger.error(`Error in ${name}:`, error);
    return handleToolError(error);
  }
}
