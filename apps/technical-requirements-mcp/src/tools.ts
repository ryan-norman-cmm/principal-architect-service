import axios from 'axios';
import {
  getCreateTechnicalRequirementSchema,
  getUpdateTechnicalRequirementSchema,
  ensureSchemasInitialized,
} from './schemas';

const API_BASE_URL = process.env.API_URL || 'http://localhost:3000/api';

// Convert Zod schema to JSON Schema format for MCP
const _zodToJsonSchema = (_zodSchema: unknown): Record<string, unknown> => {
  // Get the actual schema shape
  const shape = (_zodSchema as Record<string, unknown>)?._def?.shape || {};
  const properties: Record<string, unknown> = {};
  const required: string[] = [];

  // Add simplified input fields that map to the complex schema
  properties.title = {
    type: 'string',
    description: 'Feature title (maps to metadata.feature)',
    minLength: 1,
    maxLength: 200,
  };

  properties.description = {
    type: 'string',
    description: 'Feature description (maps to basicInfo.description)',
    minLength: 1,
    maxLength: 1000,
  };

  // Extract status enum from the actual Zod schema if it exists
  if (shape.status) {
    const statusDef = shape.status._def;
    if (statusDef?.values) {
      properties.status = {
        type: 'string',
        enum: statusDef.values,
        description: 'Current status',
      };
    } else {
      properties.status = {
        type: 'string',
        description: 'Current status',
      };
    }
  } else {
    properties.status = {
      type: 'string',
      enum: ['Draft', 'Review', 'Approved', 'Final'],
      description: 'Current status',
    };
  }

  required.push('title', 'description');

  return {
    type: 'object',
    properties,
    required,
  };
};

// Generate MCP input schema from Zod schema
const generateMCPInputSchema = () => {
  // For now, return a simple schema since schema initialization is async
  // and tools definition is synchronous. The actual Zod schema will be used
  // during validation in the handler.
  return {
    type: 'object',
    properties: {
      title: {
        type: 'string',
        description: 'Feature title (maps to metadata.feature)',
        minLength: 1,
        maxLength: 200,
      },
      description: {
        type: 'string',
        description: 'Feature description (maps to basicInfo.description)',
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
};

// Generate default structure based on Zod schema with valid defaults
const _generateDefaultFromZodSchema = (
  _zodSchema: unknown
): Record<string, unknown> => {
  const shape = (_zodSchema as Record<string, unknown>)?._def?.shape || {};
  const result: Record<string, unknown> = {};

  for (const [key, field] of Object.entries(shape)) {
    const fieldDef = (field as Record<string, unknown>)._def;

    if (fieldDef?.typeName === 'ZodObject') {
      // Recursively handle nested objects
      result[key] = _generateDefaultFromZodSchema(field);
    } else if (fieldDef?.typeName === 'ZodArray') {
      // Arrays default to empty
      result[key] = [];
    } else if (fieldDef?.typeName === 'ZodString') {
      // Generate valid defaults for strings with minimum length requirements
      const minLength =
        fieldDef?.checks?.find(
          (check: Record<string, unknown>) => check.kind === 'min'
        )?.value || 0;
      if (minLength > 0) {
        result[key] = 'A'.repeat(minLength);
      } else {
        result[key] = '';
      }
    } else if (fieldDef?.typeName === 'ZodEnum') {
      // Use first enum value as default
      result[key] = fieldDef.values?.[0] || '';
    } else {
      // Default fallback
      result[key] = '';
    }
  }

  return result;
};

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
