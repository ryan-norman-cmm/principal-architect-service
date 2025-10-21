import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

const API_BASE_URL = process.env.API_URL || 'http://localhost:3001/api';

// Load the JSON schema from the schemas directory
const productRequirementsSchemaPath = path.resolve(
  __dirname,
  '../../../schemas/product-requirements.schema.json'
);
const productRequirementsSchema = JSON.parse(
  fs.readFileSync(productRequirementsSchemaPath, 'utf8')
);

export const tools = [
  {
    name: 'create_product_requirements',
    description:
      'Create comprehensive product requirements document for a new product or feature. REQUIRED FIELDS: project_metadata, feature_summary, requirement_open_items, problem_and_solution, users_and_stakeholders, workflows, ui_requirements, notifications, access_permissions, services_integrations, requirements_priority, open_questions_risks, appendix.',
    inputSchema: productRequirementsSchema,
  },
  {
    name: 'list_product_requirements',
    description: 'List all product requirements documents',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get_product_requirements',
    description: 'Get complete product requirements document by ID',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Product requirements ID' },
      },
      required: ['id'],
    },
  },
  {
    name: 'update_product_requirements',
    description: 'Update existing product requirements document',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Product requirements ID' },
        updates: {
          type: 'object',
          description: 'Partial product requirements to update',
          properties: productRequirementsSchema.properties,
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
      case 'create_product_requirements': {
        const createResponse = await axios.post(
          `${API_BASE_URL}/product-requirements`,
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

      case 'list_product_requirements': {
        const listResponse = await axios.get(
          `${API_BASE_URL}/product-requirements`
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

      case 'get_product_requirements': {
        const { id } = args as { id: string };
        if (!id) {
          throw new Error('id parameter is required');
        }
        const getResponse = await axios.get(
          `${API_BASE_URL}/product-requirements/${id}`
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

      case 'update_product_requirements': {
        const { id, updates } = args as { id: string; updates: unknown };
        if (!id) {
          throw new Error('id parameter is required');
        }
        if (!updates) {
          throw new Error('updates parameter is required');
        }
        const updateResponse = await axios.patch(
          `${API_BASE_URL}/product-requirements/${id}`,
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
