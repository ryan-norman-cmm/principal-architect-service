import * as fs from 'fs';
import * as path from 'path';
import { apiClient } from '../utils/api-client.js';
import { logger } from '../utils/logger.js';
import { handleToolError } from '../utils/error-handler.js';

// Load the JSON schema from the schemas directory
const businessRuleDocumentsSchemaPath = path.resolve(
  __dirname,
  '../../../schemas/business-rules-document.schema.json'
);
const businessRuleDocumentsSchema = JSON.parse(
  fs.readFileSync(businessRuleDocumentsSchemaPath, 'utf8')
);

export const businessRuleDocumentsTools = [
  {
    name: 'create_business_rule_document',
    description:
      'Create a business rule document that captures product initiatives, problem scope, and business requirements. Supports structured input for metadata, scope definition, business requirements, and additional context.',
    inputSchema: businessRuleDocumentsSchema,
  },
  {
    name: 'list_business_rule_documents',
    description: 'List all business rule documents',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get_business_rule_document',
    description: 'Get complete business rule document by ID',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Business rule document ID' },
      },
      required: ['id'],
    },
  },
  {
    name: 'update_business_rule_document',
    description:
      'Update an existing business rule document with partial changes. Accepts any subset of the business rule document schema fields. All fields are optional except id. Common updates: refining scope, updating business requirements, adding context.',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'Business rule document UUID to update. Required field.',
        },
        updates: {
          ...businessRuleDocumentsSchema,
          required: [], // Make all fields optional for updates
          description:
            'Partial updates to apply. Can include any combination of business rule document fields.',
        },
      },
      required: ['id'],
    },
  },
];

interface ToolCallArgs {
  [key: string]: unknown;
}

export async function handleBusinessRuleDocumentsToolCall(
  name: string,
  args: ToolCallArgs
) {
  try {
    logger.info(`Handling tool call: ${name}`);

    switch (name) {
      case 'create_business_rule_document': {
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
          '/business-rule-documents',
          payload
        );
        logger.info('Business rule document created successfully');
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(createResponse.data, null, 2),
            },
          ],
        };
      }

      case 'list_business_rule_documents': {
        const listResponse = await apiClient.get('/business-rule-documents');
        logger.info(
          `Listed ${listResponse.data.length || 0} business rule documents`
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

      case 'get_business_rule_document': {
        const { id } = args as { id: string };
        if (!id) {
          throw new Error('id parameter is required');
        }
        const getResponse = await apiClient.get(
          `/business-rule-documents/${id}`
        );
        logger.info(`Retrieved business rule document: ${id}`);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(getResponse.data, null, 2),
            },
          ],
        };
      }

      case 'update_business_rule_document': {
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
          `/business-rule-documents/${id}`,
          payload
        );
        logger.info(`Updated business rule document: ${id}`);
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
