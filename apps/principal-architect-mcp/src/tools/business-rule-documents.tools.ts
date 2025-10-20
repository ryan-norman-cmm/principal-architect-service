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
        const createResponse = await apiClient.post(
          '/business-rule-documents',
          args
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

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error: unknown) {
    logger.error(`Error in ${name}:`, error);
    return handleToolError(error);
  }
}
