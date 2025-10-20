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
  {
    name: 'update_technical_estimate',
    description:
      'Update an existing technical estimation document with partial changes. Accepts any subset of the technical estimates schema fields. All fields are optional except id. Common updates: refining time estimates, updating breakdowns, adjusting complexity assessments.',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'Technical estimate UUID to update. Required field.',
        },
        updates: {
          ...technicalEstimatesSchema,
          required: [], // Make all fields optional for updates
          description:
            'Partial updates to apply. Can include any combination of technical estimates fields.',
        },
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

      case 'update_technical_estimate': {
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

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error: unknown) {
    logger.error(`Error in ${name}:`, error);
    return handleToolError(error);
  }
}
