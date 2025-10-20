import {
  epicVerticalSlicesTools,
  handleEpicVerticalSlicesToolCall,
} from './epic-vertical-slices.tools.js';
import {
  technicalRequirementsTools,
  handleTechnicalRequirementsToolCall,
} from './technical-requirements.tools.js';
import {
  productRequirementsTools,
  handleProductRequirementsToolCall,
} from './product-requirements.tools.js';
import {
  businessRuleDocumentsTools,
  handleBusinessRuleDocumentsToolCall,
} from './business-rule-documents.tools.js';
import {
  technicalEstimatesTools,
  handleTechnicalEstimatesToolCall,
} from './technical-estimates.tools.js';
import {
  initiativeReleasesTools,
  handleInitiativeReleasesToolCall,
} from './initiative-releases.tools.js';

// Aggregate all tools from all domains (18 total)
export const tools = [
  ...epicVerticalSlicesTools,
  ...technicalRequirementsTools,
  ...productRequirementsTools,
  ...businessRuleDocumentsTools,
  ...technicalEstimatesTools,
  ...initiativeReleasesTools,
];

interface ToolCallArgs {
  [key: string]: unknown;
}

// Unified handler that routes to the appropriate domain handler
export async function handleToolCall(name: string, args: ToolCallArgs) {
  // Epic Vertical Slices tools
  if (
    name.startsWith('create_epic_') ||
    name.startsWith('list_epic_') ||
    name.startsWith('get_epic_')
  ) {
    return handleEpicVerticalSlicesToolCall(name, args);
  }

  // Technical Requirements tools (legacy names: feature_requirements)
  if (
    name === 'create_feature_requirements' ||
    name === 'list_feature_requirements' ||
    name === 'get_feature_requirements'
  ) {
    return handleTechnicalRequirementsToolCall(name, args);
  }

  // Product Requirements tools
  if (
    name === 'create_product_requirements' ||
    name === 'list_product_requirements' ||
    name === 'get_product_requirements'
  ) {
    return handleProductRequirementsToolCall(name, args);
  }

  // Business Rule Documents tools
  if (
    name === 'create_business_rule_document' ||
    name === 'list_business_rule_documents' ||
    name === 'get_business_rule_document'
  ) {
    return handleBusinessRuleDocumentsToolCall(name, args);
  }

  // Technical Estimates tools
  if (
    name === 'create_technical_estimate' ||
    name === 'list_technical_estimates' ||
    name === 'get_technical_estimate'
  ) {
    return handleTechnicalEstimatesToolCall(name, args);
  }

  // Initiative Releases tools
  if (
    name === 'create_initiative_release' ||
    name === 'list_initiative_releases' ||
    name === 'get_initiative_release' ||
    name === 'update_initiative_release'
  ) {
    return handleInitiativeReleasesToolCall(name, args);
  }

  // Unknown tool
  throw new Error(`Unknown tool: ${name}`);
}
