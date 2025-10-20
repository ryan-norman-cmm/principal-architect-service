import * as fs from 'fs';
import * as path from 'path';
import { apiClient } from '../utils/api-client.js';
import { logger } from '../utils/logger.js';
import { handleToolError } from '../utils/error-handler.js';

// Load the JSON schema from the schemas directory
const productRequirementsSchemaPath = path.resolve(
  __dirname,
  '../../../schemas/product-requirements.schema.json'
);
const productRequirementsSchema = JSON.parse(
  fs.readFileSync(productRequirementsSchemaPath, 'utf8')
);

export const productRequirementsTools = [
  {
    name: 'create_product_requirements',
    description:
      'Create comprehensive product requirements document for a new product or feature. Supports structured input for metadata, product definition, user stories, business requirements, user experience, technical considerations, stakeholders, and risks.',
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
];

interface ToolCallArgs {
  [key: string]: unknown;
}

export async function handleProductRequirementsToolCall(
  name: string,
  args: ToolCallArgs
) {
  try {
    logger.info(`Handling tool call: ${name}`);

    switch (name) {
      case 'create_product_requirements': {
        const createResponse = await apiClient.post(
          '/product-requirements',
          args
        );
        logger.info('Product requirements created successfully');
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
        const listResponse = await apiClient.get('/product-requirements');
        logger.info(
          `Listed ${listResponse.data.length || 0} product requirements`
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
        const getResponse = await apiClient.get(`/product-requirements/${id}`);
        logger.info(`Retrieved product requirements: ${id}`);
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
