import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

const API_BASE_URL = process.env.API_URL || 'http://localhost:3001/api';

// Load the JSON schema from the schemas directory
const technicalRequirementsSchemaPath = path.resolve(
  __dirname,
  '../../../schemas/technical-requirements.schema.json'
);
const technicalRequirementsSchema = JSON.parse(
  fs.readFileSync(technicalRequirementsSchemaPath, 'utf8')
);

export const tools = [
  // Technical Requirements Tools
  {
    name: 'create_feature_requirements',
    description:
      'Create comprehensive technical requirements for a new feature or service. REQUIRED FIELDS: metadata (with feature, purpose, targetRelease, status, created, technicalLead, productManager), assumptions, problemSolutionContext, securityAuthentication, serviceDependencies, healthcareStandards, workflowOrchestration, eventsNotifications, uiTechnicalRequirements, performanceScale, testingQuality, risksMitigations, openQuestions.',
    inputSchema: technicalRequirementsSchema,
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
  {
    name: 'update_feature_requirements',
    description: 'Update existing feature technical requirements',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Technical requirement ID' },
        updates: {
          type: 'object',
          description: 'Partial technical requirements to update',
          properties: technicalRequirementsSchema.properties,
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
      // Technical Requirements handlers
      case 'create_feature_requirements': {
        const createResponse = await axios.post(
          `${API_BASE_URL}/technical-requirements`,
          args
        );
        return {
          isError: false,
          content: [
            {
              type: 'text',
              text: JSON.stringify(createResponse.data, null, 2),
            },
          ],
        };
      }

      case 'get_feature_requirements': {
        const getResponse = await axios.get(
          `${API_BASE_URL}/technical-requirements/${args.id}`
        );
        return {
          isError: false,
          content: [
            {
              type: 'text',
              text: JSON.stringify(getResponse.data, null, 2),
            },
          ],
        };
      }

      case 'update_feature_requirements': {
        const updateResponse = await axios.patch(
          `${API_BASE_URL}/technical-requirements/${args.id}`,
          args.updates
        );
        return {
          isError: false,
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
    if (axios.isAxiosError(error)) {
      const errorMessage = error.response?.data?.message || error.message;
      const statusCode = error.response?.status || 'Unknown';
      return {
        content: [
          {
            type: 'text',
            text: `API Error (${statusCode}): ${errorMessage}`,
          },
        ],
        isError: true,
      };
    }
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${
            error instanceof Error ? error.message : 'Unknown error'
          }`,
        },
      ],
      isError: true,
    };
  }
}
