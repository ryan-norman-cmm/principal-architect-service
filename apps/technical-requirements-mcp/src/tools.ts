import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

const API_BASE_URL = process.env.API_URL || 'http://localhost:3000/api';

// Load the JSON schemas from the correct relative paths
const technicalRequirementsSchemaPath = path.resolve(
  __dirname,
  '../../../libs/technical-requirements-models/config/technical-requirements.schema.json'
);
const technicalRequirementsSchema = JSON.parse(
  fs.readFileSync(technicalRequirementsSchemaPath, 'utf8')
);

const businessRuleDocumentsSchemaPath = path.resolve(
  __dirname,
  '../../../libs/business-rule-documents-models/config/business-rule-documents.schema.json'
);
const businessRuleDocumentsSchema = JSON.parse(
  fs.readFileSync(businessRuleDocumentsSchemaPath, 'utf8')
);

const productRequirementsSchemaPath = path.resolve(
  __dirname,
  '../../../libs/product-requirements-models/config/product-requirements.schema.json'
);
const productRequirementsSchema = JSON.parse(
  fs.readFileSync(productRequirementsSchemaPath, 'utf8')
);

export const tools = [
  // Technical Requirements Tools
  {
    name: 'create_feature_requirements',
    description:
      'Create comprehensive technical requirements for a new feature or service. Supports both simple input (title, description) and comprehensive structured input matching the full technical requirements schema.',
    inputSchema: technicalRequirementsSchema,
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
          description: 'Partial technical requirements to update',
          properties: technicalRequirementsSchema.properties,
        },
      },
      required: ['id', 'updates'],
    },
  },

  // Business Rule Documents Tools
  {
    name: 'create_business_rule_document',
    description:
      'Create a business rule document that captures product initiatives, problem scope, and business requirements. Supports structured input for metadata, scope definition, business requirements, and additional context.',
    inputSchema: businessRuleDocumentsSchema,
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

  // Product Requirements Tools
  {
    name: 'create_product_requirements',
    description:
      'Create comprehensive product requirements document for a new product or feature. Supports structured input for metadata, product definition, user stories, business requirements, user experience, technical considerations, stakeholders, and risks.',
    inputSchema: productRequirementsSchema,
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
      // Technical Requirements handlers
      case 'create_feature_requirements': {
        const createResponse = await axios.post(
          `${API_BASE_URL}/technical-requirements`,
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
        const updateResponse = await axios.patch(
          `${API_BASE_URL}/technical-requirements/${args.id}`,
          args.updates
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

      // Business Rule Documents handlers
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

      case 'get_business_rule_document': {
        const getResponse = await axios.get(
          `${API_BASE_URL}/business-rule-documents/${args.id}`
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
        const updateResponse = await axios.patch(
          `${API_BASE_URL}/business-rule-documents/${args.id}`,
          args.updates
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

      // Product Requirements handlers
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

      case 'get_product_requirements': {
        const getResponse = await axios.get(
          `${API_BASE_URL}/product-requirements/${args.id}`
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
        const updateResponse = await axios.patch(
          `${API_BASE_URL}/product-requirements/${args.id}`,
          args.updates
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
