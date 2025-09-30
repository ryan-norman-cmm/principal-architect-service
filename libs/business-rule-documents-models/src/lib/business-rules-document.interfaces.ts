// Business Rules Document TypeScript Interfaces
// Maps to schemas/business-rules-document.schema.json

// ============================================================================
// Main Document Interface
// ============================================================================

export interface BusinessRulesDocument {
  _id?: string;
  document_metadata: DocumentMetadata;
  overview: Overview;
  features: Feature[];
  users: User[];
  integrations: Integration[];
  workflows?: Workflow[];
  data?: DataEntity[];
  research_insights?: ResearchInsight[];
  createdAt?: Date;
  updatedAt?: Date;
}

// ============================================================================
// Document Metadata Section
// ============================================================================

export interface DocumentMetadata {
  document_id?: string;
  initiative_name?: string;
  priority?: string;
  target_release?: string;
  document_status?: string;
  document_owner?: string;
  related_documents?: string[];
}

// ============================================================================
// Overview Section
// ============================================================================

export interface Overview {
  description?: string;
  business_objectives?: string[];
  success_criteria?: string[];
  scope_included?: string[];
  scope_excluded?: string[];
  open_questions?: string[];
}

// ============================================================================
// Features Section
// ============================================================================

export interface Feature {
  feature_id?: string;
  name?: string;
  description?: string;
  mvp_status?: 'included' | 'excluded' | 'conditional';
  priority?: 'critical' | 'high' | 'medium' | 'low';
  user_types?: string[];
  triggers?: string[];
  acceptance_criteria?: string[];
  dependencies?: string[];
}

// ============================================================================
// Users Section
// ============================================================================

export interface User {
  user_id?: string;
  name?: string;
  description?: string;
  primary_use_cases?: string[];
  pain_points?: string[];
  features_used?: string[];
}

// ============================================================================
// Integrations Section
// ============================================================================

export interface Integration {
  system_id?: string;
  name?: string;
  purpose?: string;
  integration_type?: 'api' | 'webhook' | 'file' | 'database';
  data_flow?: 'inbound' | 'outbound' | 'bidirectional';
  criticality?: 'critical' | 'high' | 'medium' | 'low';
  existing?: boolean;
}

// ============================================================================
// Workflows Section (Optional)
// ============================================================================

export interface Workflow {
  workflow_id?: string;
  name?: string;
  description?: string;
  trigger?: string;
  steps?: string[];
  participants?: string[];
  success_outcome?: string;
}

// ============================================================================
// Data Section (Optional)
// ============================================================================

export interface DataEntity {
  entity_name?: string;
  description?: string;
  key_attributes?: string[];
  sources?: string[];
  usage?: string[];
}

// ============================================================================
// Research Insights Section (Optional)
// ============================================================================

export interface ResearchInsight {
  insight?: string;
  source?: string;
  impact?: string;
  related_features?: string[];
}
