import * as fs from 'fs';
import * as path from 'path';
import { apiClient } from '../utils/api-client.js';
import { logger } from '../utils/logger.js';
import { handleToolError } from '../utils/error-handler.js';

// Load the JSON schema from the schemas directory
const initiativeResourcesSchemaPath = path.resolve(
  __dirname,
  '../../../schemas/initiative-resources.schema.json'
);
const initiativeResourcesSchema = JSON.parse(
  fs.readFileSync(initiativeResourcesSchemaPath, 'utf8')
);

export const initiativeResourcesTools = [
  {
    name: 'create_initiative_resource',
    description:
      'Create a new initiative resource with name and optional description, Confluence URL, and Jira URL. Name is required and must be non-empty. Returns the created resource with ID and timestamps.',
    inputSchema: initiativeResourcesSchema,
  },
  {
    name: 'list_initiative_resources',
    description:
      'Retrieve all initiative resources sorted by most recently updated first. No input parameters required. Use this to discover existing resources.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get_initiative_resource',
    description:
      'Retrieve a single initiative resource by UUID. Returns complete resource details including id, name, description, confluenceUrl, jiraUrl, createdAt, and updatedAt.',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'Initiative resource UUID from list or create response',
        },
      },
      required: ['id'],
    },
  },
  {
    name: 'update_initiative_resource',
    description:
      'Update an existing initiative resource with partial changes. Can update name, description, confluenceUrl, and/or jiraUrl. All fields are optional except id.',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'Initiative resource UUID to update',
        },
        updates: {
          type: 'object',
          properties: {
            name: { type: 'string', minLength: 1 },
            description: { type: 'string' },
            confluenceUrl: { type: 'string', format: 'uri', maxLength: 500 },
            jiraUrl: { type: 'string', format: 'uri', maxLength: 500 },
          },
          description: 'Partial updates to apply',
        },
      },
      required: ['id'],
    },
  },
];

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
      case 'create_initiative_resource': {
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
          '/initiative-resources',
          payload
        );
        logger.info('Initiative resource created successfully');
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(createResponse.data, null, 2),
            },
          ],
        };
      }

      case 'list_initiative_resources': {
        const listResponse = await apiClient.get('/initiative-resources');
        logger.info(
          `Retrieved ${listResponse.data.length} initiative resources`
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

      case 'get_initiative_resource': {
        const { id } = args;
        if (!id || typeof id !== 'string') {
          throw new Error('id is required and must be a string');
        }

        const getResponse = await apiClient.get(`/initiative-resources/${id}`);
        logger.info(`Retrieved initiative resource: ${id}`);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(getResponse.data, null, 2),
            },
          ],
        };
      }

      case 'update_initiative_resource': {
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
          `/initiative-resources/${id}`,
          payload
        );
        logger.info(`Updated initiative resource: ${id}`);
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
