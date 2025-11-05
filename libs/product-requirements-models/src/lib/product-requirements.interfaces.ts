// Product Requirements TypeScript Interfaces
// Maps to schemas/product-requirements.schema.json

// ============================================================================
// Main Document Interface
// ============================================================================

export interface ProductRequirementsDocument {
  _id?: string;
  project_metadata: ProjectMetadata;
  feature_summary: FeatureSummary;
  requirement_open_items: RequirementOpenItem[];
  problem_and_solution: ProblemAndSolution;
  users_and_stakeholders: UsersAndStakeholders;
  workflows: Workflow[];
  ui_requirements: UiRequirements;
  notifications: Notifications;
  access_permissions: AccessPermissions;
  services_integrations: ServicesIntegrations;
  requirements_priority: RequirementsPriority;
  open_questions_risks: OpenQuestionsRisks;
  appendix: Appendix;
  createdAt?: Date;
  updatedAt?: Date;
}

// ============================================================================
// Project Metadata Section
// ============================================================================

export interface ProjectMetadata {
  project_name: string;
  document_version: string;
  created_date: string | null;
  last_modified?: string | null;
  author?: string | null;
  stakeholders?: string[];
  project_status?:
    | 'planning'
    | 'in_progress'
    | 'review'
    | 'approved'
    | 'implemented'
    | null;
}

// ============================================================================
// Feature Summary Section
// ============================================================================

export interface FeatureSummary {
  description?: string | null;
  business_value?: string | null;
  target_audience?: string | null;
  success_metrics?: SuccessMetric[];
  assumptions?: string[];
  constraints?: string[];
}

export interface SuccessMetric {
  success_indicator: string;
  leading_indicators: string[];
  lagging_indicators: string[];
}

// ============================================================================
// Requirement Open Items Section
// ============================================================================

export interface RequirementOpenItem {
  open_item: string;
  section?: string | null;
  reason?: string | null;
  answer?: string | null;
  answered_by?: string | null;
  answered_on?: string | null;
  status: 'answered' | 'pending' | 'blocked' | 'resolved';
  priority?: 'high' | 'medium' | 'low' | null;
}

// ============================================================================
// Problem and Solution Section
// ============================================================================

export interface ProblemAndSolution {
  problem_statement?: string | null;
  proposed_solution?: string | null;
  alternative_solutions?: AlternativeSolution[];
  impact_if_not_implemented?: string | null;
  primary_sufferer?: PrimarySufferer;
  secondary_impact?: SecondaryImpact;
  user_facing_capabilities?: string[];
  core_services?: string[];
  expected_benefits?: string[];
}

export interface PrimarySufferer {
  role: string;
  impact: string;
}

export interface SecondaryImpact {
  stakeholders: string[];
  impact: string;
}

export interface AlternativeSolution {
  solution: string;
  pros?: string[];
  cons?: string[];
  reason_not_chosen?: string | null;
}

// ============================================================================
// Users and Stakeholders Section
// ============================================================================

export interface UsersAndStakeholders {
  roles?: UserRole[];
  stakeholder_matrix?: StakeholderMatrixEntry[];
}

export interface UserRole {
  user_type: string;
  needs_to_do?: string | null;
  current_user_count?: number | string | null;
  future_user_count?: number | string | null;
  usage_frequency?: string | null;
  network_category?: string | null;
  pain_points?: string[];
  goals?: string[];
  primary_use_cases?: string[];
}

export interface StakeholderMatrixEntry {
  stakeholder: string;
  role: string;
  influence?: 'high' | 'medium' | 'low';
  interest?: 'high' | 'medium' | 'low';
  communication_preference?: string | null;
}

// ============================================================================
// Workflows Section
// ============================================================================

export interface Workflow {
  id: string; // Pattern: ^workflow_[0-9]+$
  name: string;
  frequency?: string | number | null;
  volume?: string | number | null;
  starting_point?: string | null;
  success_endpoint?: string | null;
  failure_scenarios?: FailureScenario[];
  steps?: WorkflowStep[];
  decision_points?: DecisionPoint[];
  business_rules?: string[];
  performance_requirements?: PerformanceRequirement;
}

export interface DecisionPoint {
  decision: string;
  information_needed: string;
  outcomes: string;
  decision_maker: string;
}

export interface FailureScenario {
  scenario: string;
  handling?: string | null;
}

export interface WorkflowStep {
  step_number: number; // minimum: 1
  action: string;
  actor?: string | null;
  location?: string | null;
  information_needed?: string | string[] | null;
  common_issues?: string | string[] | null;
  duration?: string | number | null;
  prerequisites?: string[];
  validation_rules?: string[];
}

export interface PerformanceRequirement {
  response_time?: string | null;
  throughput?: string | null;
  availability?: string | null;
}

// ============================================================================
// UI Requirements Section
// ============================================================================

export interface UiRequirements {
  pages_screens?: PageScreen[];
  design_standards?: DesignStandards;
  user_experience?: UserExperience;
}

export interface PageScreen {
  page_name: string;
  purpose?: string | null;
  user_roles?: string[];
  components?: UiComponent[];
  data_elements?: DataElement[];
  user_actions?: UserAction[];
  wireframe_reference?: string | null;
  responsive_requirements?: string | null;
}

export interface DataElement {
  element: string;
  description: string;
  source?: string | null;
}

export interface UserAction {
  action: string;
  description: string;
}

export interface UiComponent {
  component_type: string;
  description?: string | null;
  required?: boolean;
  validation_rules?: string[];
}

export interface DesignStandards {
  style_guide?: string | null;
  accessibility_requirements?: string[];
  browser_support?: string[];
  mobile_requirements?: string | null;
}

export interface UserExperience {
  navigation_flow?: string | null;
  error_handling?: string[];
  loading_states?: string[];
  feedback_mechanisms?: string[];
}

// ============================================================================
// Notifications Section
// ============================================================================

export interface Notifications {
  events?: NotificationEvent[];
  notification_preferences?: NotificationPreferences;
}

export interface NotificationEvent {
  event_name: string;
  notify_who?: string[];
  notification_methods?: (
    | 'in-app'
    | 'email'
    | 'sms'
    | 'push'
    | 'slack'
    | 'webhook'
  )[];
  description?: string | null;
  frequency?: string | null;
  template?: string | null;
  escalation_rules?: EscalationRule[];
}

export interface EscalationRule {
  condition: string;
  action: string;
  delay?: string | null;
}

export interface NotificationPreferences {
  user_configurable?: boolean;
  default_settings?: Record<string, unknown> | null;
  opt_out_options?: string[];
}

// ============================================================================
// Access Permissions Section
// ============================================================================

export interface AccessPermissions {
  roles?: Role[];
  authentication_requirements?: AuthenticationRequirements;
  data_access_controls?: DataAccessControl[];
}

export interface Role {
  role_name: string;
  description?: string | null;
  permissions?: Permission[];
  inheritance?: string[];
  restrictions?: string[];
}

export interface Permission {
  resource: string;
  actions: string[];
  conditions?: string[];
}

export interface AuthenticationRequirements {
  method?: string | null;
  multi_factor?: boolean | null;
  session_timeout?: string | number | null;
  password_requirements?: string | null;
}

export interface DataAccessControl {
  data_type: string;
  access_level: string;
  role_restrictions?: string[];
  audit_requirements?: boolean | null;
}

// ============================================================================
// Services Integrations Section
// ============================================================================

export interface ServicesIntegrations {
  internal_services?: InternalService[];
  external_services?: ExternalService[];
  data_flows?: DataFlow[];
}

export interface InternalService {
  service_name: string;
  purpose?: string | null;
  integration_type?: string | null;
  data_exchanged?: string[];
  frequency?: string | null;
  dependencies?: string[];
  sla_requirements?: string | null;
}

export interface ExternalService {
  service_name: string;
  vendor?: string | null;
  purpose?: string | null;
  integration_method?: string | null;
  authentication?: string | null;
  rate_limits?: string | null;
  cost_implications?: string | null;
  fallback_strategy?: string | null;
}

export interface DataFlow {
  flow_name: string;
  source: string;
  destination: string;
  data_format?: string | null;
  transformation_required?: boolean | null;
  error_handling?: string | null;
}

// ============================================================================
// Requirements Priority Section (MoSCoW)
// ============================================================================

export interface RequirementsPriority {
  must_have?: MustHaveRequirement[];
  should_have?: ShouldHaveRequirement[];
  could_have?: CouldHaveRequirement[];
  wont_have?: WontHaveRequirement[];
}

export interface MustHaveRequirement {
  requirement: string;
  justification?: string | null;
  impact_if_missing?: string | null;
}

export interface ShouldHaveRequirement {
  requirement: string;
  business_value?: string | null;
  effort_estimate?: string | null;
}

export interface CouldHaveRequirement {
  requirement: string;
  future_consideration?: boolean | null;
  conditions?: string | null;
}

export interface WontHaveRequirement {
  requirement: string;
  reason_excluded?: string | null;
  future_release?: boolean | null;
}

// ============================================================================
// Open Questions and Risks Section
// ============================================================================

export interface OpenQuestionsRisks {
  open_questions?: OpenQuestion[];
  risks?: Risk[];
  dependencies?: Dependency[];
}

export interface OpenQuestion {
  question: string;
  category?: string | null;
  owner?: string | null;
  due_date?: string | null;
  impact?: string | null;
  status?: 'open' | 'in_progress' | 'resolved';
}

export interface Risk {
  risk_description: string;
  probability: 'high' | 'medium' | 'low';
  impact: 'high' | 'medium' | 'low';
  mitigation_strategy?: string | null;
  owner?: string | null;
  status?: 'identified' | 'mitigating' | 'resolved' | 'accepted';
}

export interface Dependency {
  dependency: string;
  type: 'internal' | 'external' | 'technical' | 'business';
  owner?: string | null;
  target_date?: string | null;
  risk_if_delayed?: string | null;
}

// ============================================================================
// Appendix Section
// ============================================================================

export interface Appendix {
  references?: Reference[];
  glossary?: GlossaryEntry[];
  mockups_wireframes?: MockupWireframe[];
  technical_specifications?: TechnicalSpecification[];
  approval_history?: ApprovalHistoryEntry[];
}

export interface Reference {
  title: string;
  type: string;
  url?: string | null;
  description?: string | null;
}

export interface GlossaryEntry {
  term: string;
  definition: string;
  context?: string | null;
}

export interface MockupWireframe {
  name: string;
  type: 'mockup' | 'wireframe' | 'prototype';
  url?: string | null;
  description?: string | null;
  related_requirements?: string[];
}

export interface TechnicalSpecification {
  specification: string;
  details: string;
  rationale?: string | null;
}

export interface ApprovalHistoryEntry {
  version: string;
  approved_by: string;
  approval_date: string;
  comments?: string | null;
}
