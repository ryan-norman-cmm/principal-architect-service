import * as fs from 'fs';
import * as path from 'path';
import { apiClient } from '../utils/api-client.js';
import { logger } from '../utils/logger.js';
import { handleToolError } from '../utils/error-handler.js';

// Load the JSON schema from the schemas directory
const technicalRequirementsSchemaPath = path.resolve(
  __dirname,
  '../../../schemas/technical-requirements.schema.json'
);
const technicalRequirementsSchema = JSON.parse(
  fs.readFileSync(technicalRequirementsSchemaPath, 'utf8')
);

export const technicalRequirementsTools = [
  {
    name: 'create_feature_requirements',
    description:
      'Create comprehensive technical requirements for a new feature or service. Supports both simple input (title, description) and comprehensive structured input matching the full technical requirements schema.',
    inputSchema: technicalRequirementsSchema,
  },
  {
    name: 'list_feature_requirements',
    description: 'List all technical requirements documents',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get_feature_requirements',
    description: 'Get complete technical requirements document by ID',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Technical requirement ID' },
      },
      required: ['id'],
    },
  },
];

interface ToolCallArgs {
  [key: string]: unknown;
}

export async function handleTechnicalRequirementsToolCall(
  name: string,
  args: ToolCallArgs
) {
  try {
    logger.info(`Handling tool call: ${name}`);

    switch (name) {
      case 'create_feature_requirements': {
        const createResponse = await apiClient.post(
          '/technical-requirements',
          args
        );
        logger.info('Technical requirements created successfully');
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(createResponse.data, null, 2),
            },
          ],
        };
      }

      case 'list_feature_requirements': {
        const listResponse = await apiClient.get('/technical-requirements');
        logger.info(
          `Listed ${listResponse.data.length || 0} technical requirements`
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

      case 'get_feature_requirements': {
        const { id } = args as { id: string };
        if (!id) {
          throw new Error('id parameter is required');
        }
        const getResponse = await apiClient.get(
          `/technical-requirements/${id}`
        );
        logger.info(`Retrieved technical requirements: ${id}`);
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
