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
  {
    name: 'update_product_requirements',
    description:
      'Update an existing product requirements document with partial changes. Accepts any subset of the product requirements schema fields. All fields are optional except id. Common updates: refining user stories, updating business requirements, adjusting technical considerations.',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'Product requirements UUID to update. Required field.',
        },
        updates: {
          ...productRequirementsSchema,
          required: [], // Make all fields optional for updates
          description:
            'Partial updates to apply. Can include any combination of product requirements fields.',
        },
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
        // Handle case where Claude Desktop wraps data in a "data" string field
        let payload = args;
        if ('data' in args && typeof args.data === 'string') {
          try {
            payload = JSON.parse(args.data as string);
            logger.info('Parsed stringified data from Claude Desktop');
          } catch {
            logger.warn('Failed to parse data field, using args as-is');
          }
        }

        const createResponse = await apiClient.post(
          '/product-requirements',
          payload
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

      case 'update_product_requirements': {
        const { id, updates } = args as { id: string; updates: unknown };
        if (!id) {
          throw new Error('id parameter is required');
        }
        if (!updates) {
          throw new Error('updates parameter is required');
        }

        // Handle case where Claude Desktop wraps data in a "data" string field
        let payload = updates;
        if (
          typeof updates === 'object' &&
          updates !== null &&
          'data' in updates &&
          typeof (updates as Record<string, unknown>).data === 'string'
        ) {
          try {
            payload = JSON.parse(
              (updates as Record<string, unknown>).data as string
            );
            logger.info('Parsed stringified updates from Claude Desktop');
          } catch {
            logger.warn(
              'Failed to parse data field in updates, using updates as-is'
            );
          }
        }

        const updateResponse = await apiClient.patch(
          `/product-requirements/${id}`,
          payload
        );
        logger.info(`Updated product requirements: ${id}`);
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
    logger.error(`Error in ${name}:`, error);
    return handleToolError(error);
  }
}
