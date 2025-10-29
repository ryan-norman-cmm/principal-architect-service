import {
  createCRUDTools,
  type McpToolDefinition,
} from '@principal-architect-service/mcp-tool-generator';
import { initiativeResourcesSchema } from '@principal-architect-service/resource-schemas';
import { apiClient } from '../utils/api-client.js';
import { logger } from '../utils/logger.js';
import { handleToolError } from '../utils/error-handler.js';

// Lazy initialization of tools to avoid top-level await
let _toolsCache: McpToolDefinition[] | null = null;

async function getTools(): Promise<McpToolDefinition[]> {
  if (!_toolsCache) {
    const result = await createCRUDTools({
      resourceName: 'product_initiative',
      resourceNamePlural: 'product_initiatives',
      schema: initiativeResourcesSchema,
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
export const initiativeResourcesTools: McpToolDefinition[] = [];

// Initialize tools - must be called before server starts
export async function initializeInitiativeResourcesTools(): Promise<void> {
  initiativeResourcesTools.length = 0; // Clear array
  initiativeResourcesTools.push(...(await getTools()));
}

interface ToolCallArgs {
  [key: string]: unknown;
}

export async function handleInitiativeResourcesToolCall(
  name: string,
  args: ToolCallArgs
) {
  try {
    logger.info(`Handling tool call: ${name}`);

    switch (name) {
      case 'create_product_initiative': {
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
          '/product-initiatives',
          payload
        );
        logger.info('Product initiative created successfully');
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(createResponse.data, null, 2),
            },
          ],
        };
      }

      case 'list_product_initiatives': {
        const listResponse = await apiClient.get('/product-initiatives');
        logger.info(
          `Retrieved ${listResponse.data.length} product initiatives`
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

      case 'get_product_initiative': {
        const { id } = args;
        if (!id || typeof id !== 'string') {
          throw new Error('id is required and must be a string');
        }

        const getResponse = await apiClient.get(`/product-initiatives/${id}`);
        logger.info(`Retrieved product initiative: ${id}`);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(getResponse.data, null, 2),
            },
          ],
        };
      }

      case 'update_product_initiative': {
        const { id, updates } = args;
        if (!id || typeof id !== 'string') {
          throw new Error('id is required and must be a string');
        }

        // Handle Claude Desktop data wrapper for updates field
        let payload = updates;
        if (
          updates &&
          typeof updates === 'object' &&
          'data' in updates &&
          typeof (updates as Record<string, unknown>).data === 'string'
        ) {
          try {
            payload = JSON.parse(
              (updates as Record<string, unknown>).data as string
            );
            logger.info('Parsed stringified updates data from Claude Desktop');
          } catch {
            logger.warn('Failed to parse updates data field, using as-is');
          }
        }

        const updateResponse = await apiClient.patch(
          `/product-initiatives/${id}`,
          payload
        );
        logger.info(`Updated product initiative: ${id}`);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(updateResponse.data, null, 2),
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
