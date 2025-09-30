import type { BusinessRulesDocument } from '@principal-architect-service/business-rule-documents-models';

// Simple DTO that matches the interface structure from the models library
// TypeScript types provide compile-time validation
export class CreateBusinessRuleDocumentDto implements BusinessRulesDocument {
  document_metadata!: {
    document_id?: string;
    initiative_name?: string;
    priority?: string;
    target_release?: string;
    document_status?: string;
    document_owner?: string;
    related_documents?: string[];
  };

  overview!: {
    description?: string;
    business_objectives?: string[];
    success_criteria?: string[];
    scope_included?: string[];
    scope_excluded?: string[];
    open_questions?: string[];
  };

  features!: Array<{
    feature_id?: string;
    name?: string;
    description?: string;
    mvp_status?: 'included' | 'excluded' | 'conditional';
    priority?: 'critical' | 'high' | 'medium' | 'low';
    user_types?: string[];
    triggers?: string[];
    acceptance_criteria?: string[];
    dependencies?: string[];
  }>;

  users!: Array<{
    user_id?: string;
    name?: string;
    description?: string;
    primary_use_cases?: string[];
    pain_points?: string[];
    features_used?: string[];
  }>;

  integrations!: Array<{
    system_id?: string;
    name?: string;
    purpose?: string;
    integration_type?: 'api' | 'webhook' | 'file' | 'database';
    data_flow?: 'inbound' | 'outbound' | 'bidirectional';
    criticality?: 'critical' | 'high' | 'medium' | 'low';
    existing?: boolean;
  }>;

  workflows?: Array<{
    workflow_id?: string;
    name?: string;
    description?: string;
    trigger?: string;
    steps?: string[];
    participants?: string[];
    success_outcome?: string;
  }>;

  data?: Array<{
    entity_name?: string;
    description?: string;
    key_attributes?: string[];
    sources?: string[];
    usage?: string[];
  }>;

  research_insights?: Array<{
    insight?: string;
    source?: string;
    impact?: string;
    related_features?: string[];
  }>;
}
