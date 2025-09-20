import axios from 'axios';
import {
  getCreateTechnicalRequirementSchema,
  getUpdateTechnicalRequirementSchema,
  ensureSchemasInitialized,
} from './schemas';
import {
  generateJSONSchemaFromDTO,
  MetadataDto,
  BasicInfoDto,
} from '@principal-architect-service/technical-requirements-models';

const API_BASE_URL = process.env.API_URL || 'http://localhost:3000/api';

// Remove unused Zod introspection function - replaced with DTO generator

// Generate MCP input schema from DTOs
const generateMCPInputSchema = () => {
  try {
    // Generate simplified schema combining metadata and basic info
    const metadataSchema = generateJSONSchemaFromDTO(MetadataDto, {
      simplified: true,
      mappings: {
        title: 'feature',
        status: 'status',
      },
    });

    const basicInfoSchema = generateJSONSchemaFromDTO(BasicInfoDto, {
      simplified: true,
      mappings: {
        description: 'description',
        priority: 'priority',
      },
    });

    // Combine the schemas
    return {
      type: 'object',
      properties: {
        ...metadataSchema.properties,
        ...basicInfoSchema.properties,
      },
      required: ['title', 'description'], // Keep it simple for MCP input
    };
  } catch {
    // Fallback to hardcoded schema if DTO generation fails
    return {
      type: 'object',
      properties: {
        title: {
          type: 'string',
          description: 'Feature title (maps to metadata.feature)',
          minLength: 1,
          maxLength: 100,
        },
        description: {
          type: 'string',
          description: 'Feature description (maps to basicInfo.description)',
          minLength: 20,
          maxLength: 500,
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

// Remove unused Zod default generation function - replaced with DTO generator

// Map simple MCP input to simplified technical requirement structure
const mapInputToTechnicalRequirement = (input: Record<string, unknown>) => {
  return {
    metadata: {
      feature: input.title as string,
      purpose: input.description as string,
      status: (input.status as string) || 'Draft',
    },
    basicInfo: {
      description: input.description as string,
      priority: 'Medium', // Default priority
      tags: [],
    },
  };
};

export const tools = [
  {
    name: 'create_feature_requirements',
    description:
      'Create comprehensive technical requirements for a new feature or service. Supports both simple input (title, description) and comprehensive structured input matching the full technical requirements schema.',
    inputSchema: generateMCPInputSchema(),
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
        // Map simple input to full technical requirement structure
        const mappedData = mapInputToTechnicalRequirement(args);

        // Validate using Zod schema
        const createSchema = getCreateTechnicalRequirementSchema();
        const validationResult = createSchema.safeParse(mappedData);

        if (!validationResult.success) {
          return {
            content: [
              {
                type: 'text',
                text: `Validation error: ${validationResult.error.issues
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

        const createData = validationResult.data;
        const createResponse = await axios.post(
          `${API_BASE_URL}/technical-requirements`,
          createData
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

      case 'get_feature_requirements': {
        const getResponse = await axios.get(
          `${API_BASE_URL}/technical-requirements/${args.id}`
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
              text: JSON.stringify(updateResponse.data, null, 2),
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
              text: JSON.stringify(featureResponse.data, null, 2),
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
