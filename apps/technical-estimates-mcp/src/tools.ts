import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

const API_BASE_URL = process.env.API_URL || 'http://localhost:3001/api';

// Load the JSON schema from the schemas directory
const technicalEstimatesSchemaPath = path.resolve(
  __dirname,
  '../../../schemas/technical-estimates.schema.json'
);
const technicalEstimatesSchema = JSON.parse(
  fs.readFileSync(technicalEstimatesSchemaPath, 'utf8')
);

export const tools = [
  {
    name: 'create_technical_estimate',
    description:
      'Create comprehensive technical estimation document for a feature. REQUIRED FIELDS: metadata, securityAuthentication, serviceDependencies, healthcareStandards, workflowOrchestration, eventsNotifications, uiTechnicalRequirements, performanceScale, testingQuality, platformCapabilities, summary, assumptions, criticalPath.',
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
    description: 'Update existing technical estimation document',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Technical estimate ID' },
        updates: {
          type: 'object',
          description: 'Partial technical estimation to update',
          properties: technicalEstimatesSchema.properties,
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
      case 'create_technical_estimate': {
        const createResponse = await axios.post(
          `${API_BASE_URL}/technical-estimates`,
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

      case 'list_technical_estimates': {
        const listResponse = await axios.get(
          `${API_BASE_URL}/technical-estimates`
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
        const getResponse = await axios.get(
          `${API_BASE_URL}/technical-estimates/${id}`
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

      case 'update_technical_estimate': {
        const { id, updates } = args as { id: string; updates: unknown };
        if (!id) {
          throw new Error('id parameter is required');
        }
        if (!updates) {
          throw new Error('updates parameter is required');
        }
        const updateResponse = await axios.patch(
          `${API_BASE_URL}/technical-estimates/${id}`,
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
