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
  return _toolsCache;
}

// Export synchronous array for immediate use (will be initialized by server startup)
export const adrsTools: McpToolDefinition[] = [];

// Initialize tools - must be called before server starts
export async function initializeADRsTools(): Promise<void> {
  adrsTools.length = 0; // Clear array
  adrsTools.push(...(await getTools()));
}

interface ToolCallArgs {
  [key: string]: unknown;
}

export async function handleADRsToolCall(name: string, args: ToolCallArgs) {
  try {
    logger.info(`Handling ADR tool call: ${name}`);

    switch (name) {
      case 'create_adr': {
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

      case 'list_adrs': {
        const listResponse = await apiClient.get(
          '/architecture-decision-records'
        );
        logger.info(`Retrieved ${listResponse.data.length} ADRs`);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(listResponse.data, null, 2),
            },
          ],
        };
      }

      case 'get_adr': {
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

      case 'update_adr': {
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

      case 'search_adrs': {
        const { keyword, withRelevance } = args;
        if (typeof keyword !== 'string') {
          throw new Error('keyword must be a string');
        }
        const searchUrl = `/architecture-decision-records/search?keyword=${encodeURIComponent(
          keyword
        )}${withRelevance === true ? '&withRelevance=true' : ''}`;
        const searchResponse = await apiClient.get(searchUrl);
        logger.info(`Searched ADRs with keyword: ${keyword}`);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(searchResponse.data, null, 2),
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

      default:
        throw new Error(`Unknown ADR tool: ${name}`);
    }
  } catch (error) {
    return handleToolError(error);
  }
}
