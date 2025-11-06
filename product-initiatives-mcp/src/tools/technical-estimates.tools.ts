import {
  createCRUDTools,
  type McpToolDefinition,
} from '@principal-architect-service/mcp-tool-generator';
import {
  technicalEstimatesSchema,
  minimalTechnicalEstimatesCreateSchema,
} from '@principal-architect-service/resource-schemas';
import { apiClient } from '../utils/api-client.js';
import { logger } from '../utils/logger.js';
import { handleToolError } from '../utils/error-handler.js';

// Lazy initialization of tools to avoid top-level await
let _toolsCache: McpToolDefinition[] | null = null;

async function getTools(): Promise<McpToolDefinition[]> {
  if (!_toolsCache) {
    const result = await createCRUDTools({
      resourceName: 'technical_estimates',
      schema: technicalEstimatesSchema,
      createSchema: minimalTechnicalEstimatesCreateSchema,
    });

    // Add custom publish-summary tool
    const publishSummaryTool: McpToolDefinition = {
      name: 'publish_technical_estimates_summary',
      description:
        'Publish technical estimates summary to Confluence with intelligent rounding. Aggregates estimates by category and applies duration-based rounding rules (<2mo: 2-week increments, 2-6mo: conditional monthly, 6+mo: quarterly). Returns success status, page URL, and summary statistics.',
      inputSchema: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            description: 'UUID of the technical estimates document to publish',
          },
        },
        required: ['id'],
      },
    };

    _toolsCache = [...result.tools, publishSummaryTool];
  }
  // Type guard - at this point _toolsCache is definitely not null
  if (!_toolsCache) {
    throw new Error('Failed to initialize tools');
  }
  return _toolsCache;
}

// Export synchronous array for immediate use (will be initialized by server startup)
export const technicalEstimatesTools: McpToolDefinition[] = [];

// Initialize tools - must be called before server starts
export async function initializeTechnicalEstimatesTools(): Promise<void> {
  technicalEstimatesTools.length = 0; // Clear array
  technicalEstimatesTools.push(...(await getTools()));
}

interface ToolCallArgs {
  [key: string]: unknown;
}

export async function handleTechnicalEstimatesToolCall(
  name: string,
  args: ToolCallArgs
) {
  try {
    logger.info(`Handling tool call: ${name}`);

    switch (name) {
      case 'create_technical_estimates': {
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
          '/technical-estimates',
          payload
        );
        logger.info('Technical estimate created successfully');
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(createResponse.data, null, 2),
            },
          ],
        };
      }

      case 'list_technical_estimates': {
        const listResponse = await apiClient.get('/technical-estimates');
        logger.info(
          `Listed ${listResponse.data.length || 0} technical estimates`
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

      case 'get_technical_estimates': {
        const { id } = args as { id: string };
        if (!id) {
          throw new Error('id parameter is required');
        }
        const getResponse = await apiClient.get(`/technical-estimates/${id}`);
        logger.info(`Retrieved technical estimate: ${id}`);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(getResponse.data, null, 2),
            },
          ],
        };
      }

      case 'update_technical_estimates': {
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
          `/technical-estimates/${id}`,
          payload
        );
        logger.info(`Updated technical estimate: ${id}`);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(updateResponse.data, null, 2),
            },
          ],
        };
      }

      case 'publish_technical_estimates_summary': {
        const { id } = args as { id: string };
        if (!id) {
          throw new Error('id parameter is required');
        }

        const publishResponse = await apiClient.post(
          `/technical-estimates/${id}/publish-summary`
        );
        logger.info(`Published technical estimates summary: ${id}`);

        const result = publishResponse.data;

        // Build navigation section if detailed estimates URL is available
        const navigationSection = result.detailedEstimatesUrl
          ? `\n🔗 Detailed Estimates: ${result.detailedEstimatesUrl}\n`
          : '';

        return {
          content: [
            {
              type: 'text',
              text: `Successfully published technical estimates summary to Confluence!

✅ Status: ${result.success ? 'Published' : 'Failed'}
🔗 Summary Page: ${result.pageUrl || 'N/A'}${navigationSection}
📊 Summary Statistics:
   • Total Categories: ${result.summary?.componentCount || 0}
   • Non-Zero Categories: ${result.summary?.categories || 0}
   • Grand Total (Precise): ${result.summary?.grandTotal?.precise || 'N/A'}
   • Grand Total (Rounded): ${result.summary?.grandTotal?.rounded || 'N/A'}

The summary page displays:
   - Aggregated estimates by category with intelligent rounding
   - Both precise and rounded totals for transparency
   - Rounding rule descriptions for each category
   - Grand total with applied rounding methodology${
     result.detailedEstimatesUrl
       ? '\n   - Navigation link to detailed technical estimates'
       : ''
   }

Full Response:
${JSON.stringify(result, null, 2)}`,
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
