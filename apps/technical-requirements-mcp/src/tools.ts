import axios from 'axios';
import {
  getCreateTechnicalRequirementSchema,
  getUpdateTechnicalRequirementSchema,
  ensureSchemasInitialized,
} from './schemas';

const API_BASE_URL = process.env.API_URL || 'http://localhost:3000';

export const tools = [
  {
    name: 'create_feature_requirements',
    description:
      'Create comprehensive technical requirements for a new feature or service',
    inputSchema: {
      type: 'object',
      properties: {
        title: {
          type: 'string',
          description: 'Feature title',
          minLength: 1,
          maxLength: 200,
        },
        description: {
          type: 'string',
          description: 'Feature description',
          minLength: 1,
          maxLength: 1000,
        },
        priority: {
          type: 'string',
          enum: ['Low', 'Medium', 'High', 'Critical'],
          description: 'Priority level',
        },
        status: {
          type: 'string',
          enum: ['Draft', 'Review', 'Approved', 'Final'],
          description: 'Current status',
        },
        projectId: {
          type: 'string',
          description: 'Optional project ID',
          maxLength: 100,
        },
        metadata: {
          type: 'object',
          properties: {
            feature: { type: 'string' },
            purpose: { type: 'string' },
            targetRelease: { type: 'string' },
            requirementStatus: {
              type: 'string',
              enum: ['Draft', 'Review', 'Approved', 'Final'],
            },
            technicalLead: { type: 'string' },
            productManager: { type: 'string' },
          },
          required: [],
        },
        problemContext: {
          type: 'object',
          properties: {
            businessProblem: { type: 'string' },
            technicalApproach: { type: 'string' },
            keyChallenges: { type: 'string' },
            solutionArchitecture: { type: 'string' },
          },
          required: [],
        },
        security: {
          type: 'object',
          properties: {
            oauth2Scopes: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  scope: { type: 'string' },
                  purpose: { type: 'string' },
                  userRoles: { type: 'array', items: { type: 'string' } },
                },
              },
            },
            roleBasedAccess: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  userRole: { type: 'string' },
                  controlName: { type: 'string' },
                  dataResource: { type: 'string' },
                  accessLevel: {
                    type: 'string',
                    enum: ['Read', 'Write', 'Full'],
                  },
                  contextRestrictions: { type: 'string' },
                  requiredScope: { type: 'string' },
                },
              },
            },
          },
          required: [],
        },
      },
      required: ['title', 'description', 'metadata'],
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
  {
    name: 'update_feature_requirements',
    description: 'Update existing feature technical requirements',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Technical requirement ID' },
        updates: {
          type: 'object',
          description: 'Fields to update (partial)',
        },
      },
      required: ['id', 'updates'],
    },
  },
  {
    name: 'find_requirements_by_feature',
    description: 'Find technical requirements by feature name',
    inputSchema: {
      type: 'object',
      properties: {
        feature: { type: 'string', description: 'Feature name to search for' },
      },
      required: ['feature'],
    },
  },
];

interface ToolCallArgs {
  [key: string]: unknown;
}

export async function handleToolCall(name: string, args: ToolCallArgs) {
  try {
    // Ensure schemas are initialized before using them
    await ensureSchemasInitialized();

    switch (name) {
      case 'create_feature_requirements': {
        const createData = getCreateTechnicalRequirementSchema().parse(args);
        const createResponse = await axios.post(
          `${API_BASE_URL}/technical-requirements`,
          createData
        );
        return {
          content: [
            {
              type: 'text',
              text: `Successfully created feature requirements: ${JSON.stringify(
                createResponse.data,
                null,
                2
              )}`,
            },
          ],
        };
      }

      case 'get_feature_requirements': {
        const getResponse = await axios.get(
          `${API_BASE_URL}/technical-requirements/${args.id}`
        );
        return {
          content: [
            {
              type: 'text',
              text: `Feature requirements: ${JSON.stringify(
                getResponse.data,
                null,
                2
              )}`,
            },
          ],
        };
      }

      case 'update_feature_requirements': {
        const updateData = getUpdateTechnicalRequirementSchema().parse(
          args.updates
        );
        const updateResponse = await axios.patch(
          `${API_BASE_URL}/technical-requirements/${args.id}`,
          updateData
        );
        return {
          content: [
            {
              type: 'text',
              text: `Successfully updated feature requirements: ${JSON.stringify(
                updateResponse.data,
                null,
                2
              )}`,
            },
          ],
        };
      }

      case 'find_requirements_by_feature': {
        const featureResponse = await axios.get(
          `${API_BASE_URL}/technical-requirements/by-feature/${encodeURIComponent(
            args.feature as string
          )}`
        );
        return {
          content: [
            {
              type: 'text',
              text: `Requirements for feature "${
                args.feature
              }": ${JSON.stringify(featureResponse.data, null, 2)}`,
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
