import * as fs from 'fs';
import * as path from 'path';
import { apiClient } from '../utils/api-client.js';
import { logger } from '../utils/logger.js';
import { handleToolError } from '../utils/error-handler.js';

// Load the JSON schema from the schemas directory
const epicVerticalSlicesSchemaPath = path.resolve(
  __dirname,
  '../../../schemas/epic-vertical-slices.schema.json'
);
const epicVerticalSlicesSchema = JSON.parse(
  fs.readFileSync(epicVerticalSlicesSchemaPath, 'utf8')
);

export const epicVerticalSlicesTools = [
  {
    name: 'create_epic_vertical_slice',
    description:
      'Create an epic vertical slices breakdown for an initiative. Breaks down initiatives into sequenced, prioritized epic-sized vertical slices optimized for incremental value delivery and continuous learning.',
    inputSchema: epicVerticalSlicesSchema,
  },
  {
    name: 'list_epic_vertical_slices',
    description: 'List all epic vertical slice breakdowns',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get_epic_vertical_slice',
    description: 'Get complete epic vertical slices breakdown by ID',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Epic breakdown ID' },
      },
      required: ['id'],
    },
  },
];

interface ToolCallArgs {
  [key: string]: unknown;
}

export async function handleEpicVerticalSlicesToolCall(
  name: string,
  args: ToolCallArgs
) {
  try {
    logger.info(`Handling tool call: ${name}`);

    switch (name) {
      case 'create_epic_vertical_slice': {
        const createResponse = await apiClient.post(
          '/epic-vertical-slices',
          args
        );
        logger.info('Epic vertical slice created successfully');
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(createResponse.data, null, 2),
            },
          ],
        };
      }

      case 'list_epic_vertical_slices': {
        const listResponse = await apiClient.get('/epic-vertical-slices');
        logger.info(
          `Listed ${listResponse.data.length || 0} epic vertical slices`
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

      case 'get_epic_vertical_slice': {
        const { id } = args as { id: string };
        if (!id) {
          throw new Error('id parameter is required');
        }
        const getResponse = await apiClient.get(`/epic-vertical-slices/${id}`);
        logger.info(`Retrieved epic vertical slice: ${id}`);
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
