import * as fs from 'fs';
import * as path from 'path';
import { apiClient } from '../utils/api-client.js';
import { logger } from '../utils/logger.js';
import { handleToolError } from '../utils/error-handler.js';

// Load the JSON schema from the schemas directory
const technicalEstimatesSchemaPath = path.resolve(
  __dirname,
  '../../../schemas/technical-estimates.schema.json'
);
const technicalEstimatesSchema = JSON.parse(
  fs.readFileSync(technicalEstimatesSchemaPath, 'utf8')
);

export const technicalEstimatesTools = [
  {
    name: 'create_technical_estimate',
    description:
      'Create comprehensive technical estimation document for a feature. Supports detailed breakdown across security, services, healthcare standards, workflows, events, UI, performance, testing, and platform capabilities with time estimates.',
    inputSchema: technicalEstimatesSchema,
  },
  {
    name: 'list_technical_estimates',
    description: 'List all technical estimation documents',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get_technical_estimate',
    description: 'Get complete technical estimation document by ID',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Technical estimate ID' },
      },
      required: ['id'],
    },
  },
];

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
      case 'create_technical_estimate': {
        const createResponse = await apiClient.post(
          '/technical-estimates',
          args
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

      case 'get_technical_estimate': {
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

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error: unknown) {
    logger.error(`Error in ${name}:`, error);
    return handleToolError(error);
  }
}
