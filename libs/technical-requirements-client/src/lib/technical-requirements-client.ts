// Main MCP Client for Technical Requirements

// MCP SDK types are handled automatically by the client methods
import { CallToolRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { ClaudeService, type ClaudeConfig } from './claude-service.js';
import { MCPConnection } from './connection.js';
import type {
  BusinessRuleDocument,
  ClientResponse,
  ConnectionConfig,
  CreateBusinessRuleDocumentInput,
  CreateFeatureRequirementsInput,
  CreateProductRequirementsInput,
  ProductRequirement,
  TechnicalRequirement,
  UpdateBusinessRuleDocumentInput,
  UpdateFeatureRequirementsInput,
  UpdateProductRequirementsInput,
} from './types.js';

interface MCPResponse {
  content?: Array<{ type: string; text: string }>;
  isError?: boolean;
}

export class TechnicalRequirementsClient {
  private connection: MCPConnection;
  private claudeService?: ClaudeService;

  constructor(config: ConnectionConfig & { claudeConfig?: ClaudeConfig } = {}) {
    this.connection = new MCPConnection(config);

    // Initialize Claude service if API key is available
    if (config.claudeConfig?.apiKey || process.env['ANTHROPIC_API_KEY']) {
      try {
        this.claudeService = new ClaudeService(config.claudeConfig);
      } catch (error) {
        // eslint-disable-next-line no-console
        console.warn(
          'Claude API integration disabled:',
          error instanceof Error ? error.message : 'Unknown error'
        );
      }
    }
  }

  /**
   * Connect to the MCP server
   */
  async connect(): Promise<void> {
    await this.connection.connect();
  }

  /**
   * Disconnect from the MCP server
   */
  async disconnect(): Promise<void> {
    await this.connection.disconnect();
  }

  /**
   * Check if connected to MCP server
   */
  get isConnected(): boolean {
    return this.connection.isConnected;
  }

  /**
   * Create comprehensive technical requirements for a new feature
   */
  async createFeatureRequirements(
    input: CreateFeatureRequirementsInput
  ): Promise<ClientResponse<TechnicalRequirement>> {
    try {
      const response = await this.connection.withConnection(async client => {
        return await client.callTool({
          name: 'create_feature_requirements',
          arguments: input,
        });
      });

      return this.parseToolResponse<TechnicalRequirement>(response);
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get complete technical requirements document by ID
   */
  async getFeatureRequirements(
    id: string
  ): Promise<ClientResponse<TechnicalRequirement>> {
    try {
      const response = await this.connection.withConnection(async client => {
        return await client.callTool({
          name: 'get_feature_requirements',
          arguments: { id },
        });
      });

      return this.parseToolResponse<TechnicalRequirement>(response);
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Update existing feature technical requirements
   */
  async updateFeatureRequirements(
    id: string,
    updates: UpdateFeatureRequirementsInput
  ): Promise<ClientResponse<TechnicalRequirement>> {
    try {
      const response = await this.connection.withConnection(async client => {
        return await client.request(
          {
            method: 'tools/call',
            params: {
              name: 'update_feature_requirements',
              arguments: { id, updates },
            },
          },
          CallToolRequestSchema
        );
      });

      return this.parseToolResponse<TechnicalRequirement>(response);
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Create a business rule document
   */
  async createBusinessRuleDocument(
    input: CreateBusinessRuleDocumentInput
  ): Promise<ClientResponse<BusinessRuleDocument>> {
    try {
      const response = await this.connection.withConnection(async client => {
        return await client.callTool({
          name: 'create_business_rule_document',
          arguments: input,
        });
      });

      return this.parseToolResponse<BusinessRuleDocument>(response);
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get complete business rule document by ID
   */
  async getBusinessRuleDocument(
    id: string
  ): Promise<ClientResponse<BusinessRuleDocument>> {
    try {
      const response = await this.connection.withConnection(async client => {
        return await client.callTool({
          name: 'get_business_rule_document',
          arguments: { id },
        });
      });

      return this.parseToolResponse<BusinessRuleDocument>(response);
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Update existing business rule document
   */
  async updateBusinessRuleDocument(
    id: string,
    updates: UpdateBusinessRuleDocumentInput
  ): Promise<ClientResponse<BusinessRuleDocument>> {
    try {
      const response = await this.connection.withConnection(async client => {
        return await client.callTool({
          name: 'update_business_rule_document',
          arguments: { id, updates },
        });
      });

      return this.parseToolResponse<BusinessRuleDocument>(response);
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Execute operation with automatic connection management
   */
  async withClient<T>(
    operation: (client: TechnicalRequirementsClient) => Promise<T>
  ): Promise<T> {
    const wasConnected = this.isConnected;

    try {
      if (!wasConnected) {
        await this.connect();
      }

      return await operation(this);
    } finally {
      if (!wasConnected && this.isConnected) {
        await this.disconnect();
      }
    }
  }

  /**
   * Generate technical requirements using Claude AI
   * This method uses Claude to generate comprehensive technical requirements
   */
  async generateRequirementsWithClaude(
    featureName: string,
    businessContext: string,
    additionalContext?: Record<string, unknown>
  ): Promise<ClientResponse<string>> {
    if (!this.claudeService) {
      return {
        success: false,
        error:
          'Claude API integration not available. Please configure ANTHROPIC_API_KEY.',
      };
    }

    try {
      const claudeResponse = await this.claudeService.generateRequirements(
        featureName,
        businessContext,
        additionalContext
      );

      if (claudeResponse.success && claudeResponse.content) {
        return {
          success: true,
          data: claudeResponse.content,
        };
      } else {
        return {
          success: false,
          error:
            claudeResponse.error ||
            'Failed to generate requirements with Claude',
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Process prompts from MCP server using Claude AI
   * This method retrieves prompts from the MCP server and processes them with Claude
   */
  async processPromptWithClaude(
    promptName: string,
    promptArguments: Record<string, unknown> = {}
  ): Promise<ClientResponse<string>> {
    if (!this.claudeService) {
      return {
        success: false,
        error:
          'Claude API integration not available. Please configure ANTHROPIC_API_KEY.',
      };
    }

    try {
      // Get the prompt template from MCP server
      const promptResponse = await this.connection.withConnection(
        async client => {
          return await client.getPrompt({
            name: promptName,
            arguments: promptArguments as { [x: string]: string },
          });
        }
      );

      // Extract prompt text from MCP response
      let promptText = '';
      if (
        promptResponse &&
        promptResponse.messages &&
        promptResponse.messages.length > 0
      ) {
        const message = promptResponse.messages[0];
        if (message.content && message.content.type === 'text') {
          promptText = message.content.text;
        }
      }

      if (!promptText) {
        return {
          success: false,
          error: 'Failed to retrieve prompt template from MCP server',
        };
      }

      // Process with Claude
      const claudeResponse =
        await this.claudeService.processRequirementsWithClaude(
          promptText,
          promptArguments
        );

      if (claudeResponse.success && claudeResponse.content) {
        return {
          success: true,
          data: claudeResponse.content,
        };
      } else {
        return {
          success: false,
          error: claudeResponse.error || 'Failed to process prompt with Claude',
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Analyze requirements gaps using Claude AI
   */
  async analyzeRequirementsGapsWithClaude(
    requirementId: string
  ): Promise<ClientResponse<string>> {
    if (!this.claudeService) {
      return {
        success: false,
        error:
          'Claude API integration not available. Please configure ANTHROPIC_API_KEY.',
      };
    }

    try {
      // First get the requirement document
      const requirementResponse = await this.getFeatureRequirements(
        requirementId
      );
      if (!requirementResponse.success) {
        return {
          success: false,
          error: `Failed to retrieve requirement document: ${requirementResponse.error}`,
        };
      }

      const requirementDocument = JSON.stringify(
        requirementResponse.data,
        null,
        2
      );

      // Get the analysis prompt from MCP server
      const promptResponse = await this.processPromptWithClaude(
        'analyze_feature_gaps',
        {
          requirement_id: requirementId,
        }
      );

      if (!promptResponse.success) {
        return {
          success: false,
          error: `Failed to get analysis prompt: ${promptResponse.error}`,
        };
      }

      // Analyze with Claude
      const claudeResponse = await this.claudeService.analyzeRequirementsGaps(
        requirementDocument,
        promptResponse.data as string
      );

      if (claudeResponse.success && claudeResponse.content) {
        return {
          success: true,
          data: claudeResponse.content,
        };
      } else {
        return {
          success: false,
          error:
            claudeResponse.error ||
            'Failed to analyze requirements with Claude',
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Compare multiple requirements using Claude AI
   */
  async compareRequirementsWithClaude(
    requirementIds: string[]
  ): Promise<ClientResponse<string>> {
    if (!this.claudeService) {
      return {
        success: false,
        error:
          'Claude API integration not available. Please configure ANTHROPIC_API_KEY.',
      };
    }

    try {
      // Get all requirement documents
      const requirementDocuments: string[] = [];
      for (const id of requirementIds) {
        const response = await this.getFeatureRequirements(id);
        if (response.success) {
          requirementDocuments.push(JSON.stringify(response.data, null, 2));
        } else {
          return {
            success: false,
            error: `Failed to retrieve requirement document ${id}: ${response.error}`,
          };
        }
      }

      // Get the comparison prompt from MCP server
      const promptResponse = await this.processPromptWithClaude(
        'compare_features',
        {
          requirement_ids: requirementIds,
        }
      );

      if (!promptResponse.success) {
        return {
          success: false,
          error: `Failed to get comparison prompt: ${promptResponse.error}`,
        };
      }

      // Compare with Claude
      const claudeResponse = await this.claudeService.compareRequirements(
        requirementDocuments,
        promptResponse.data as string
      );

      if (claudeResponse.success && claudeResponse.content) {
        return {
          success: true,
          data: claudeResponse.content,
        };
      } else {
        return {
          success: false,
          error:
            claudeResponse.error ||
            'Failed to compare requirements with Claude',
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Create a product requirements document
   */
  async createProductRequirements(
    input: CreateProductRequirementsInput
  ): Promise<ClientResponse<ProductRequirement>> {
    try {
      const response = await this.connection.withConnection(async client => {
        return await client.callTool({
          name: 'create_product_requirements',
          arguments: input,
        });
      });

      return this.parseToolResponse<ProductRequirement>(response);
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get complete product requirements document by ID
   */
  async getProductRequirements(
    id: string
  ): Promise<ClientResponse<ProductRequirement>> {
    try {
      const response = await this.connection.withConnection(async client => {
        return await client.callTool({
          name: 'get_product_requirements',
          arguments: { id },
        });
      });

      return this.parseToolResponse<ProductRequirement>(response);
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Update existing product requirements document
   */
  async updateProductRequirements(
    id: string,
    updates: UpdateProductRequirementsInput
  ): Promise<ClientResponse<ProductRequirement>> {
    try {
      const response = await this.connection.withConnection(async client => {
        return await client.callTool({
          name: 'update_product_requirements',
          arguments: { id, updates },
        });
      });

      return this.parseToolResponse<ProductRequirement>(response);
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Check if Claude API integration is available
   */
  get hasClaudeIntegration(): boolean {
    return !!this.claudeService;
  }

  /**
   * Parse MCP tool response into typed client response
   */
  private parseToolResponse<T>(response: unknown): ClientResponse<T> {
    try {
      // Handle MCP SDK response format
      if (
        response &&
        (response as MCPResponse).content &&
        Array.isArray((response as MCPResponse).content)
      ) {
        const text = (response as MCPResponse).content?.[0]?.text || '{}';

        // Handle error responses first
        if ((response as MCPResponse).isError) {
          return {
            success: false,
            error: text || 'MCP server error',
          };
        }

        // Try to parse as direct JSON first (MCP best practice)
        try {
          const data = JSON.parse(text) as T;
          return { success: true, data };
        } catch {
          // Fallback: Check for legacy message patterns

          // Check if the response contains "Successfully" indicating success
          if (text.includes('Successfully')) {
            // Extract JSON from the success message
            const jsonMatch = text.match(/Successfully [^:]+: ({[\s\S]*})/);
            if (jsonMatch) {
              const data = JSON.parse(jsonMatch[1]) as T;
              return { success: true, data };
            }
          }

          // Check for other success patterns like "Feature requirements: {json}"
          if (text.includes('Feature requirements:')) {
            const jsonMatch = text.match(/Feature requirements: ({[\s\S]*})/);
            if (jsonMatch) {
              const data = JSON.parse(jsonMatch[1]) as T;
              return { success: true, data };
            }
          }

          // Check for other patterns like "Requirements for feature: {json}"
          if (text.includes('Requirements for feature')) {
            const jsonMatch = text.match(
              /Requirements for feature [^:]*: ({[\s\S]*})/
            );
            if (jsonMatch) {
              const data = JSON.parse(jsonMatch[1]) as T;
              return { success: true, data };
            }
          }

          // Check for business rule document patterns
          if (text.includes('Business rule document:')) {
            const jsonMatch = text.match(/Business rule document: ({[\s\S]*})/);
            if (jsonMatch) {
              const data = JSON.parse(jsonMatch[1]) as T;
              return { success: true, data };
            }
          }

          // Check for business rule document creation patterns
          if (text.includes('Successfully created business rule document:')) {
            const jsonMatch = text.match(
              /Successfully created business rule document: ({[\s\S]*})/
            );
            if (jsonMatch) {
              const data = JSON.parse(jsonMatch[1]) as T;
              return { success: true, data };
            }
          }

          // Check for product requirements patterns
          if (text.includes('Product requirements:')) {
            const jsonMatch = text.match(/Product requirements: ({[\s\S]*})/);
            if (jsonMatch) {
              const data = JSON.parse(jsonMatch[1]) as T;
              return { success: true, data };
            }
          }

          // Check for product requirements creation patterns
          if (text.includes('Successfully created product requirements:')) {
            const jsonMatch = text.match(
              /Successfully created product requirements: ({[\s\S]*})/
            );
            if (jsonMatch) {
              const data = JSON.parse(jsonMatch[1]) as T;
              return { success: true, data };
            }
          }

          // If all parsing attempts fail, throw the error
          throw new Error('Unable to parse response as JSON');
        }
      }

      // Try to parse response directly as JSON
      const data = JSON.parse(JSON.stringify(response)) as T;
      return { success: true, data };
    } catch (error) {
      return {
        success: false,
        error: `Failed to parse response: ${
          error instanceof Error ? error.message : 'Invalid JSON'
        }`,
      };
    }
  }
}

// Export a convenience function for creating a client
export function createTechnicalRequirementsClient(
  config: ConnectionConfig = {}
): TechnicalRequirementsClient {
  return new TechnicalRequirementsClient(config);
}
