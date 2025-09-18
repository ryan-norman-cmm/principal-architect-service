// Technical Requirements Types - Shared interfaces

import type { Priority, Status } from './enums';

// Core metadata interface - required fields per new schema
export interface Metadata {
  feature: string;
  purpose: string;
  targetRelease: string;
  businessRulesDocument?: string | null;
  productRequirements?: string | null;
  status: 'Draft' | 'Review' | 'Approved' | 'Final';
  created: string | null; // date format
  approved?: string | null; // date format
  technicalLead: string;
  productManager: string;
}

// Problem/Solution context interface - required fields per new schema
export interface ProblemSolutionContext {
  businessProblem: string;
  highLevelTechnicalApproach: string;
  keyTechnicalChallenges: string;
  solutionArchitecture: string;
}

// Legacy Assumption interface (for backward compatibility)
export interface Assumption {
  description?: string;
  category?: string;
  riskLevel?: string;
}

// OAuth2 scope interface - required fields per new schema
export interface OAuth2Scope {
  scope: string; // pattern: ^(patient|user|system)/[A-Za-z]+\.(read|write|rs|cruds|\*)$
  purpose: string;
  userRoles: string[];
}

// Role-based access interface - required fields per new schema
export interface RoleBasedAccess {
  userRole: string;
  controlName: string;
  dataResource: string;
  accessLevel: 'Read' | 'Write' | 'Full';
  contextRestrictions: string;
  requiredScope: string;
}

// Security/Authentication interface - required fields per new schema
export interface SecurityAuthentication {
  oauth2Scopes: OAuth2Scope[];
  roleBasedAccessControls: RoleBasedAccess[];
}

// Internal Service interface - required fields per new schema
export interface InternalService {
  service: string;
  fhirEndpoint: string; // pattern: ^(GET|POST|PUT|DELETE) /fhir/
  purpose: string;
}

export interface ExternalEndpoint {
  system: string;
  endpoint: string;
  type: 'External' | 'Acquisition' | 'Legacy';
  apiType: 'REST' | 'Kafka' | 'GraphQL' | 'SOAP' | 'Webhook' | 'WebSocket';
  authentication: string;
  purpose: string;
}

export interface ExternalIntegrations {
  outgoingEndpoints: ExternalEndpoint[];
  incomingEndpoints: ExternalEndpoint[];
}

export interface ServiceDependencies {
  internalServices: InternalService[];
  externalIntegrations: ExternalIntegrations;
  graphqlRequirements: GraphQLRequirements;
}

// GraphQL interfaces - required fields per new schema
export interface GraphQLQuery {
  queryName: string;
  purpose: string;
  dataResources: string;
  operationType: 'FHIR Read' | 'FHIR Search' | 'Non-FHIR';
}

export interface GraphQLMutation {
  mutationName: string;
  purpose: string;
  operation: string;
  operationType: 'FHIR Create' | 'FHIR Update' | 'FHIR Delete' | 'Non-FHIR';
}

export interface GraphQLRequirements {
  requiredQueries: GraphQLQuery[];
  requiredMutations: GraphQLMutation[];
}

// FHIR interfaces - required fields per new schema
export interface FhirResourceMapping {
  useCase: string;
  fhirResource: string;
  profile: string;
}

export interface HealthcareStandards {
  fhirResourceMapping: FhirResourceMapping[];
}

// Workflow Orchestration interfaces - required fields per new schema
export interface WorkflowDefinition {
  workflowName: string;
  workflowType:
    | 'Saga/Compensation'
    | 'State Machine'
    | 'Sequential'
    | 'Service Task'
    | 'Event-Driven'
    | 'Human-Centric';
  bpmElements: string;
  dmnTables: string;
  externalCalls: string;
  humanTasks: string;
  errorPaths: string;
}

export interface WorkflowStep {
  action: string;
  actor: string;
  errorHandling?: string | null;
}

export interface WorkflowDetail {
  workflowName: string;
  steps: WorkflowStep[];
}

export interface DecisionRule {
  inputs: (string | number | boolean)[];
  outputs: (string | number | boolean | null)[];
  action: string;
}

export interface DecisionTable {
  tableName: string;
  inputs: string[];
  outputs: string[];
  rules: DecisionRule[];
}

export interface WorkflowOrchestration {
  workflowDefinitions: WorkflowDefinition[];
  workflowDetails: WorkflowDetail[];
  decisionTables: DecisionTable[];
}

// Events and Notifications interfaces - required fields per new schema
export interface EntityLifecycleEvent {
  eventName: string; // pattern: ^[a-z]+\.[a-z]+(\.[a-z]+)?$
  primaryResource: string;
  triggerCondition: string;
  eventPayload: string;
  interaction: 'Create' | 'Update' | 'Delete' | 'N/A';
  fhirPathExpression?: string | null;
}

export interface EventsNotifications {
  entityLifecycleEvents: EntityLifecycleEvent[];
}

// UI Technical Requirements interfaces - required fields per new schema
export interface ScreenSpec {
  name: string;
  purpose: string;
  screenComponents: string;
  performanceTarget: string;
}

export interface ComponentSpec {
  name: string;
  purpose: string;
  screen: string;
  dataElements: string;
  userActions: string;
  note?: string | null;
}

export interface NotificationSpec {
  name: string;
  purpose: string;
  channel: 'SMS' | 'Email' | 'Fax' | 'In-App' | 'External Vendor';
  dataElements: string;
}

export interface GeneratedDocumentSpec {
  name: string;
  purpose: string;
  type: 'CSV' | 'Word' | 'PDF' | 'Image' | 'Other';
  dataElements: string;
}

export interface UITechnicalRequirements {
  screenSpecs: ScreenSpec[];
  componentSpecs: ComponentSpec[];
  notificationSpecs: NotificationSpec[];
  generatedDocumentSpecs?: GeneratedDocumentSpec[] | string;
}

// Performance and Scale interfaces - required fields per new schema
export interface PerformanceTarget {
  userAction: string;
  p50Target: string;
  p99Target: string;
  notes?: string | null;
}

export interface LoadProjection {
  metric: string;
  projectedVolume: string;
  peak?: string | null;
  notes?: string | null;
}

export interface DataRetention {
  dataType: string;
  retentionPeriod: string;
  archivalStrategy: string;
  notes?: string | null;
}

export interface GrowthProjection {
  data: string;
  storageGrowthRate: string;
  hotStorageRequirement: string;
  annualColdStorageRequirement: string;
  notes?: string | null;
}

export interface PerformanceScale {
  performanceTargets: PerformanceTarget[];
  loadProjections: LoadProjection[];
  dataRetention: DataRetention[];
  growthProjections: GrowthProjection[];
}

// Testing and Quality interfaces - required fields per new schema
export interface TestScenario {
  name: string;
  type: 'Happy Path' | 'Failure';
  given: string[];
  when: string[];
  then: string[];
}

export interface TestFeature {
  feature: string;
  scenarios: TestScenario[];
}

export interface ProductionSmokeTest {
  workflow: string;
  reason: string;
  keyChecks: string;
}

export interface MonitoringAlerting {
  metric: string;
  alertThreshold: string;
  action: string;
}

export interface TestingQuality {
  testScenarios: TestFeature[];
  productionSmokeTests: ProductionSmokeTest[];
  monitoringAlerting: MonitoringAlerting[];
}

// Risks and Mitigations interfaces - required fields per new schema
export interface TechnicalRisk {
  risk: string;
  identifiedBy: 'Product' | 'Technology' | 'Other';
  impact: 'Low' | 'Medium' | 'High' | 'Critical';
  probability: 'Low' | 'Medium' | 'High';
  mitigationStrategy: string;
}

export interface RisksMitigations {
  technicalRisks: TechnicalRisk[];
}

// Open Questions interfaces - required fields per new schema
export interface ArchitectureQuestion {
  question: string;
  impactOnArchitecture: string;
  sizingImpact: 'Small' | 'Medium' | 'Large';
  needByWhen: string;
  answer?: string | null;
  answeredBy?: string | null;
  answeredOn?: string | null; // date format
}

export interface OpenQuestions {
  architectureQuestions: ArchitectureQuestion[];
}

// Technical Requirements - Comprehensive Schema Only
export interface TechnicalRequirement {
  // Database fields
  _id?: string;

  // Required comprehensive schema fields
  metadata: Metadata;
  assumptions: string[];
  problemSolutionContext: ProblemSolutionContext;
  securityAuthentication: SecurityAuthentication;
  serviceDependencies: ServiceDependencies;
  healthcareStandards: HealthcareStandards;
  workflowOrchestration: WorkflowOrchestration;
  eventsNotifications: EventsNotifications;
  uiTechnicalRequirements: UITechnicalRequirements;
  performanceScale: PerformanceScale;
  testingQuality: TestingQuality;
  risksMitigations: RisksMitigations;
  openQuestions: OpenQuestions;
}

// Create and Update DTO interfaces (type-only)
export type CreateTechnicalRequirementInput = Omit<TechnicalRequirement, '_id'>;

export type UpdateTechnicalRequirementInput =
  Partial<CreateTechnicalRequirementInput>;

// Query and response types
export interface TechnicalRequirementQuery {
  id?: string;
  feature?: string;
  status?: Status;
  priority?: Priority;
}
