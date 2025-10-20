import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

const API_BASE_URL = process.env.API_URL || 'http://localhost:3001/api';

// Load the JSON schema from the correct relative path
const epicVerticalSlicesSchemaPath = path.resolve(
  __dirname,
  '../../../schemas/epic-vertical-slices.schema.json'
);
const epicVerticalSlicesSchema = JSON.parse(
  fs.readFileSync(epicVerticalSlicesSchemaPath, 'utf8')
);

export const tools = [
  {
    name: 'create_epic_breakdown',
    description:
      'Create an epic vertical slices breakdown for an initiative. Breaks down initiatives into sequenced, prioritized epic-sized vertical slices optimized for incremental value delivery and continuous learning.',
    inputSchema: epicVerticalSlicesSchema,
  },
  {
    name: 'list_epic_breakdowns',
    description: 'List all epic vertical slice breakdowns',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get_epic_breakdown',
    description: 'Get complete epic vertical slices breakdown by ID',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Epic breakdown ID' },
      },
      required: ['id'],
    },
  },
  {
    name: 'update_epic_breakdown',
    description: 'Update existing epic vertical slices breakdown',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Epic breakdown ID' },
        updates: {
          type: 'object',
          description: 'Partial epic breakdown to update',
          properties: epicVerticalSlicesSchema.properties,
        },
      },
      required: ['id', 'updates'],
    },
  },
];

interface ToolCallArgs {
  [key: string]: unknown;
}

export async function handleToolCall(name: string, args: ToolCallArgs) {
  try {
    switch (name) {
      case 'create_epic_breakdown': {
        const createResponse = await axios.post(
          `${API_BASE_URL}/epic-vertical-slices`,
          args
        );
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(createResponse.data, null, 2),
            },
          ],
        };
      }

      case 'list_epic_breakdowns': {
        const listResponse = await axios.get(
          `${API_BASE_URL}/epic-vertical-slices`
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

      case 'get_epic_breakdown': {
        const { id } = args as { id: string };
        if (!id) {
          throw new Error('id parameter is required');
        }
        const getResponse = await axios.get(
          `${API_BASE_URL}/epic-vertical-slices/${id}`
        );
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(getResponse.data, null, 2),
            },
          ],
        };
      }

      case 'update_epic_breakdown': {
        const { id, updates } = args as { id: string; updates: unknown };
        if (!id) {
          throw new Error('id parameter is required');
        }
        if (!updates) {
          throw new Error('updates parameter is required');
        }
        const updateResponse = await axios.patch(
          `${API_BASE_URL}/epic-vertical-slices/${id}`,
          updates
        );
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
    if (axios.isAxiosError(error)) {
      const errorMessage = error.response?.data?.message || error.message;
      const statusCode = error.response?.status;
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              error: true,
              message: errorMessage,
              statusCode,
              details: error.response?.data,
            }),
          },
        ],
        isError: true,
      };
    }

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            error: true,
            message:
              error instanceof Error ? error.message : 'Unknown error occurred',
          }),
        },
      ],
      isError: true,
    };
  }
}
