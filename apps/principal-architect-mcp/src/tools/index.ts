import {
  technicalRequirementsTools,
  handleTechnicalRequirementsToolCall,
  initializeTechnicalRequirementsTools,
} from './technical-requirements.tools.js';
import {
  productRequirementsTools,
  handleProductRequirementsToolCall,
  initializeProductRequirementsTools,
} from './product-requirements.tools.js';
import {
  businessRuleDocumentsTools,
  handleBusinessRuleDocumentsToolCall,
  initializeBusinessRuleDocumentsTools,
} from './business-rule-documents.tools.js';
import {
  technicalEstimatesTools,
  handleTechnicalEstimatesToolCall,
  initializeTechnicalEstimatesTools,
} from './technical-estimates.tools.js';
import {
  initiativeReleasesTools,
  handleInitiativeReleasesToolCall,
  initializeInitiativeReleasesTools,
} from './initiative-releases.tools.js';
import {
  initiativeResourcesTools,
  handleInitiativeResourcesToolCall,
  initializeInitiativeResourcesTools,
} from './initiative-resources.tools.js';

// Initialize all tools before server starts
export async function initializeTools(): Promise<void> {
  await initializeProductRequirementsTools();
  await initializeTechnicalRequirementsTools();
  await initializeBusinessRuleDocumentsTools();
  await initializeTechnicalEstimatesTools();
  await initializeInitiativeReleasesTools();
  await initializeInitiativeResourcesTools();
}

// Aggregate all tools from all domains (24 total: 4 per domain)
// Each domain has: create, list, get, update
// Using a getter function to access tools after initialization
export const tools = {
  get value() {
    return [
      ...technicalRequirementsTools,
      ...productRequirementsTools,
      ...businessRuleDocumentsTools,
      ...technicalEstimatesTools,
      ...initiativeReleasesTools,
      ...initiativeResourcesTools,
    ];
  },
};

interface ToolCallArgs {
  [key: string]: unknown;
}

// Unified handler that routes to the appropriate domain handler
export async function handleToolCall(name: string, args: ToolCallArgs) {
  // Technical Requirements tools (legacy names: feature_requirements)
  if (
    name === 'create_feature_requirements' ||
    name === 'list_feature_requirements' ||
    name === 'get_feature_requirements' ||
    name === 'update_feature_requirements'
  ) {
    return handleTechnicalRequirementsToolCall(name, args);
  }

  // Product Requirements tools
  if (
    name === 'create_product_requirements' ||
    name === 'list_product_requirements' ||
    name === 'get_product_requirements' ||
    name === 'update_product_requirements'
  ) {
    return handleProductRequirementsToolCall(name, args);
  }

  // Business Rule Documents tools
  if (
    name === 'create_business_rule_document' ||
    name === 'list_business_rule_documents' ||
    name === 'get_business_rule_document' ||
    name === 'update_business_rule_document'
  ) {
    return handleBusinessRuleDocumentsToolCall(name, args);
  }

  // Technical Estimates tools
  if (
    name === 'create_technical_estimates' ||
    name === 'list_technical_estimates' ||
    name === 'get_technical_estimates' ||
    name === 'update_technical_estimates'
  ) {
    return handleTechnicalEstimatesToolCall(name, args);
  }

  // Initiative Releases tools
  if (
    name === 'create_initiative_releases' ||
    name === 'list_initiative_releases' ||
    name === 'get_initiative_releases' ||
    name === 'update_initiative_releases'
  ) {
    return handleInitiativeReleasesToolCall(name, args);
  }

  // Initiative Resources tools
  if (
    name === 'create_initiative_resources' ||
    name === 'list_initiative_resources' ||
    name === 'get_initiative_resources' ||
    name === 'update_initiative_resources'
  ) {
    return handleInitiativeResourcesToolCall(name, args);
  }

  // Unknown tool
  throw new Error(`Unknown tool: ${name}`);
}
