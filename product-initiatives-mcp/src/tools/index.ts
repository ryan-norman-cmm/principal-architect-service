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
import {
  technologySelectionsTools,
  handleTechnologySelectionsToolCall,
  initializeTechnologySelectionsTools,
} from './technology-selections.tools.js';
import {
  adrsTools,
  handleADRsToolCall,
  initializeADRsTools,
} from './adrs.tools.js';

// Initialize all tools before server starts
export async function initializeTools(): Promise<void> {
  await initializeProductRequirementsTools();
  await initializeTechnicalRequirementsTools();
  await initializeBusinessRuleDocumentsTools();
  await initializeTechnicalEstimatesTools();
  await initializeInitiativeReleasesTools();
  await initializeInitiativeResourcesTools();
  await initializeTechnologySelectionsTools();
  await initializeADRsTools();
}

// Aggregate all tools from all domains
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
      ...technologySelectionsTools,
      ...adrsTools,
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
    name === 'update_feature_requirements' ||
    name === 'create_technical_requirements' ||
    name === 'list_technical_requirements' ||
    name === 'get_technical_requirements' ||
    name === 'update_technical_requirements' ||
    name === 'publish_technical_requirements_to_confluence'
  ) {
    return handleTechnicalRequirementsToolCall(name, args);
  }

  // Product Requirements tools
  if (
    name === 'create_product_requirements' ||
    name === 'list_product_requirements' ||
    name === 'get_product_requirements' ||
    name === 'update_product_requirements' ||
    name === 'publish_product_requirements'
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
    name === 'update_initiative_releases' ||
    name === 'publish_initiative_releases'
  ) {
    return handleInitiativeReleasesToolCall(name, args);
  }

  // Product Initiative tools
  if (
    name === 'create_product_initiative' ||
    name === 'list_product_initiatives' ||
    name === 'get_product_initiative' ||
    name === 'update_product_initiative'
  ) {
    return handleInitiativeResourcesToolCall(name, args);
  }

  // Technology Selection tools
  if (
    name === 'create_technology_selection' ||
    name === 'list_technology_selections' ||
    name === 'get_technology_selection' ||
    name === 'update_technology_selection' ||
    name === 'delete_technology_selection' ||
    name === 'search_technology_selections' ||
    name === 'filter_technology_selections_by_category' ||
    name === 'deprecate_technology_selection'
  ) {
    return handleTechnologySelectionsToolCall(name, args);
  }

  // Architecture Decision Record (ADR) tools
  if (
    name === 'create_architecture_decision_records' ||
    name === 'list_architecture_decision_records' ||
    name === 'get_architecture_decision_records' ||
    name === 'update_architecture_decision_records' ||
    name === 'update_architecture_decision_record_option' ||
    name === 'search_architecture_decision_records' ||
    name === 'delete_architecture_decision_records' ||
    name === 'publish_architecture_decision_record'
  ) {
    return handleADRsToolCall(name, args);
  }

  // Unknown tool
  throw new Error(`Unknown tool: ${name}`);
}
