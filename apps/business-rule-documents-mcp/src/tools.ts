import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

const API_BASE_URL = process.env.API_URL || 'http://localhost:3000/api';

// Load the JSON schema from the schemas directory
const businessRuleDocumentsSchemaPath = path.resolve(
  __dirname,
  '../../../schemas/business-rules-document.schema.json'
);
const businessRuleDocumentsSchema = JSON.parse(
  fs.readFileSync(businessRuleDocumentsSchemaPath, 'utf8')
);

export const tools = [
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
    description: 'Update existing business rule document',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Business rule document ID' },
        updates: {
          type: 'object',
          description: 'Partial business rule document to update',
          properties: businessRuleDocumentsSchema.properties,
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
      case 'create_business_rule_document': {
        const createResponse = await axios.post(
          `${API_BASE_URL}/business-rule-documents`,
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

      case 'list_business_rule_documents': {
        const listResponse = await axios.get(
          `${API_BASE_URL}/business-rule-documents`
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
        const getResponse = await axios.get(
          `${API_BASE_URL}/business-rule-documents/${id}`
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

      case 'update_business_rule_document': {
        const { id, updates } = args as { id: string; updates: unknown };
        if (!id) {
          throw new Error('id parameter is required');
        }
        if (!updates) {
          throw new Error('updates parameter is required');
        }
        const updateResponse = await axios.patch(
          `${API_BASE_URL}/business-rule-documents/${id}`,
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
