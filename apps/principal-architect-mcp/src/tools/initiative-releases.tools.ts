import * as fs from 'fs';
import * as path from 'path';
import { apiClient } from '../utils/api-client.js';
import { logger } from '../utils/logger.js';
import { handleToolError } from '../utils/error-handler.js';

// Load the JSON schema from the schemas directory
const initiativeReleasesSchemaPath = path.resolve(
  __dirname,
  '../../../schemas/initiative-releases.schema.json'
);
const initiativeReleasesSchema = JSON.parse(
  fs.readFileSync(initiativeReleasesSchemaPath, 'utf8')
);

export const initiativeReleasesTools = [
  {
    name: 'create_initiative_release',
    description:
      'Create an initiative release plan that breaks down initiatives into sequenced, prioritized releases optimized for value delivery. Supports structured input for metadata, release overview, and detailed releases.',
    inputSchema: initiativeReleasesSchema,
  },
  {
    name: 'list_initiative_releases',
    description: 'List all initiative release plans',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get_initiative_release',
    description: 'Get complete initiative release plan by ID',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Initiative release ID' },
      },
      required: ['id'],
    },
  },
];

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
      case 'create_initiative_release': {
        const createResponse = await apiClient.post(
          '/initiative-releases',
          args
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

      case 'get_initiative_release': {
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

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error: unknown) {
    logger.error(`Error in ${name}:`, error);
    return handleToolError(error);
  }
}
