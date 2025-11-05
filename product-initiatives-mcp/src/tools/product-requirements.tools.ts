import {
  createCRUDTools,
  type McpToolDefinition,
} from '@principal-architect-service/mcp-tool-generator';
import {
  productRequirementsSchema,
  minimalProductRequirementsCreateSchema,
} from '@principal-architect-service/resource-schemas';
import { apiClient } from '../utils/api-client.js';
import { logger } from '../utils/logger.js';
import { handleToolError } from '../utils/error-handler.js';

// Lazy initialization of tools to avoid top-level await
let _toolsCache: McpToolDefinition[] | null = null;

async function getTools(): Promise<McpToolDefinition[]> {
  if (!_toolsCache) {
    const result = await createCRUDTools({
      resourceName: 'product_requirements',
      schema: productRequirementsSchema,
      createSchema: minimalProductRequirementsCreateSchema,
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
export const productRequirementsTools: McpToolDefinition[] = [];

// Initialize tools - must be called before server starts
export async function initializeProductRequirementsTools(): Promise<void> {
  productRequirementsTools.length = 0; // Clear array
  productRequirementsTools.push(...(await getTools()));

  // Add publish to Confluence tool
  productRequirementsTools.push({
    name: 'publish_product_requirements',
    description:
      'Publish a product requirements document to an existing Confluence page. The product requirements must have a confluencePageUrl set (use update_product_requirements with confluencePageUrl field first). This will overwrite the existing page content with the formatted product requirements document.',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'The UUID of the product requirements to publish',
        },
      },
      required: ['id'],
    },
  });
}

interface ToolCallArgs {
  [key: string]: unknown;
}

export async function handleProductRequirementsToolCall(
  name: string,
  args: ToolCallArgs
) {
  try {
    logger.info(`Handling tool call: ${name}`);

    switch (name) {
      case 'create_product_requirements': {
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
          '/product-requirements',
          payload
        );
        logger.info('Product requirements created successfully');
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(createResponse.data, null, 2),
            },
          ],
        };
      }

      case 'list_product_requirements': {
        const listResponse = await apiClient.get('/product-requirements');
        logger.info(
          `Listed ${listResponse.data.length || 0} product requirements`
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

      case 'get_product_requirements': {
        const { id } = args as { id: string };
        if (!id) {
          throw new Error('id parameter is required');
        }
        const getResponse = await apiClient.get(`/product-requirements/${id}`);
        logger.info(`Retrieved product requirements: ${id}`);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(getResponse.data, null, 2),
            },
          ],
        };
      }

      case 'update_product_requirements': {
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
          `/product-requirements/${id}`,
          payload
        );
        logger.info(`Updated product requirements: ${id}`);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(updateResponse.data, null, 2),
            },
          ],
        };
      }

      case 'publish_product_requirements': {
        const { id } = args;
        if (typeof id !== 'string') {
          throw new Error('id must be a string');
        }
        logger.info(`Publishing product requirement to Confluence: ${id}`);

        const publishResponse = await apiClient.post(
          `/product-requirements/${id}/publish-to-confluence`,
          {},
          { timeout: 60000 } // 60 second timeout for Confluence publish
        );

        logger.info(
          `Successfully published product requirement to Confluence: ${id}`,
          publishResponse.data
        );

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
