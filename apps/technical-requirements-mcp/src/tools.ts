import axios from 'axios';
import { z } from 'zod';
import {
  generateJSONSchemaFromDTO,
  MetadataDto,
  BasicInfoDto,
} from '@principal-architect-service/technical-requirements-models';

// Local Zod schemas for MCP validation (replacing SchemaRegistry dependency)
const TechnicalRequirementSchema = z.object({
  metadata: z.object({
    feature: z.string().min(1).max(100),
    purpose: z.string().min(1).max(500),
    status: z.enum(['Draft', 'Review', 'Approved', 'Final']),
    created: z.string().optional(),
  }),
  basicInfo: z.object({
    description: z.string().min(20).max(500),
    priority: z.enum(['Low', 'Medium', 'High', 'Critical']),
    tags: z.array(z.string()).optional(),
  }),
});

// Helper functions for schema access
const getCreateTechnicalRequirementSchema = () => TechnicalRequirementSchema;
const getUpdateTechnicalRequirementSchema = () =>
  TechnicalRequirementSchema.partial();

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
];

interface ToolCallArgs {
  [key: string]: unknown;
}

export async function handleToolCall(name: string, args: ToolCallArgs) {
  try {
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
                  .map(e => `${e.path.join('.')}: ${e.message}`)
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
