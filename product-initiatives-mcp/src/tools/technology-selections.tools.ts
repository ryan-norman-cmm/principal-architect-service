import {
  createCRUDTools,
  type McpToolDefinition,
} from '@principal-architect-service/mcp-tool-generator';
import { minimalTechnologySelectionCreateSchema } from '@principal-architect-service/resource-schemas';
import { apiClient } from '../utils/api-client.js';
import { logger } from '../utils/logger.js';
import { handleToolError } from '../utils/error-handler.js';

// Lazy initialization of tools to avoid top-level await
let _toolsCache: McpToolDefinition[] | null = null;

async function getTools(): Promise<McpToolDefinition[]> {
  if (!_toolsCache) {
    const result = await createCRUDTools({
      resourceName: 'technology_selection',
      resourceNamePlural: 'technology_selections',
      schema: minimalTechnologySelectionCreateSchema,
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
export const technologySelectionsTools: McpToolDefinition[] = [];

// Initialize tools - must be called before server starts
export async function initializeTechnologySelectionsTools(): Promise<void> {
  technologySelectionsTools.length = 0; // Clear array
  technologySelectionsTools.push(...(await getTools()));
}

interface ToolCallArgs {
  [key: string]: unknown;
}

export async function handleTechnologySelectionsToolCall(
  name: string,
  args: ToolCallArgs
) {
  try {
    logger.info(`Handling tool call: ${name}`);

    switch (name) {
      case 'create_technology_selection': {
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
          '/technology-selections',
          payload
        );
        logger.info('Technology selection created successfully');
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(createResponse.data, null, 2),
            },
          ],
        };
      }

      case 'list_technology_selections': {
        const listResponse = await apiClient.get('/technology-selections');
        logger.info(
          `Retrieved ${listResponse.data.length} technology selections`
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

      case 'get_technology_selection': {
        const { id } = args;
        if (typeof id !== 'string') {
          throw new Error('id must be a string');
        }
        const getResponse = await apiClient.get(`/technology-selections/${id}`);
        logger.info(`Retrieved technology selection: ${id}`);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(getResponse.data, null, 2),
            },
          ],
        };
      }

      case 'update_technology_selection': {
        const { id, ...updateData } = args;
        if (typeof id !== 'string') {
          throw new Error('id must be a string');
        }

        // Handle case where Claude Desktop wraps data in a "data" string field
        let payload = updateData;
        if ('data' in updateData && typeof updateData.data === 'string') {
          try {
            payload = JSON.parse(updateData.data as string);
            logger.info('Parsed stringified data from Claude Desktop');
          } catch {
            logger.warn('Failed to parse data field, using args as-is');
          }
        }

        const updateResponse = await apiClient.patch(
          `/technology-selections/${id}`,
          payload
        );
        logger.info(`Updated technology selection: ${id}`);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(updateResponse.data, null, 2),
            },
          ],
        };
      }

      case 'delete_technology_selection': {
        const { id } = args;
        if (typeof id !== 'string') {
          throw new Error('id must be a string');
        }
        await apiClient.delete(`/technology-selections/${id}`);
        logger.info(`Deleted technology selection: ${id}`);
        return {
          content: [
            {
              type: 'text',
              text: `Technology selection ${id} deleted successfully`,
            },
          ],
        };
      }

      case 'search_technology_selections': {
        const { keyword } = args;
        if (typeof keyword !== 'string') {
          throw new Error('keyword must be a string');
        }
        const searchResponse = await apiClient.get(
          `/technology-selections/search?keyword=${encodeURIComponent(keyword)}`
        );
        logger.info(`Searched technology selections with keyword: ${keyword}`);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(searchResponse.data, null, 2),
            },
          ],
        };
      }

      case 'filter_technology_selections_by_category': {
        const { category } = args;
        if (typeof category !== 'string') {
          throw new Error('category must be a string');
        }
        const filterResponse = await apiClient.get(
          `/technology-selections/category/${category}`
        );
        logger.info(`Filtered technology selections by category: ${category}`);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(filterResponse.data, null, 2),
            },
          ],
        };
      }

      case 'deprecate_technology_selection': {
        const { id, replacementId } = args;
        if (typeof id !== 'string') {
          throw new Error('id must be a string');
        }
        const payload: { replacementId?: string } = {};
        if (replacementId && typeof replacementId === 'string') {
          payload.replacementId = replacementId;
        }
        const deprecateResponse = await apiClient.post(
          `/technology-selections/${id}/deprecate`,
          payload
        );
        logger.info(`Deprecated technology selection: ${id}`);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(deprecateResponse.data, null, 2),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return handleToolError(error);
  }
}
