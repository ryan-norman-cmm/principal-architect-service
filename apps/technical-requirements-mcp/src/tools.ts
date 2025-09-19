import axios from 'axios';
import {
  getUpdateTechnicalRequirementSchema,
  ensureSchemasInitialized,
} from './schemas';
import { SchemaTransformer } from '@principal-architect-service/technical-requirements-models';

const API_BASE_URL = process.env.API_URL || 'http://localhost:3000';

// Generate dynamic input schema that supports both simple and comprehensive input
const generateDynamicInputSchema = () => {
  try {
    return SchemaTransformer.generateMCPInputSchema('TechnicalRequirement');
  } catch {
    // Fallback schema if generation fails
    return {
      type: 'object',
      properties: {
        title: {
          type: 'string',
          description: 'Feature title (will map to metadata.feature)',
          minLength: 1,
          maxLength: 200,
        },
        description: {
          type: 'string',
          description: 'Feature description (will map to metadata.purpose)',
          minLength: 1,
          maxLength: 1000,
        },
        status: {
          type: 'string',
          enum: ['Draft', 'Review', 'Approved', 'Final'],
          description: 'Current status',
        },
      },
      required: ['title', 'description'],
    };
  }
};

export const tools = [
  {
    name: 'create_feature_requirements',
    description:
      'Create comprehensive technical requirements for a new feature or service. Supports both simple input (title, description) and comprehensive structured input matching the full technical requirements schema.',
    inputSchema: generateDynamicInputSchema(),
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
        // Use dynamic schema transformation to handle input with intelligent defaults
        const transformationResult = SchemaTransformer.transformAndValidate(
          'TechnicalRequirement',
          args
        );

        if (!transformationResult.success) {
          return {
            content: [
              {
                type: 'text',
                text: `Validation error: ${transformationResult.error.issues
                  .map(
                    (e: { path: string[]; message: string }) =>
                      `${e.path.join('.')}: ${e.message}`
                  )
                  .join(', ')}`,
              },
            ],
            isError: true,
          };
        }

        const createData = transformationResult.data;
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
