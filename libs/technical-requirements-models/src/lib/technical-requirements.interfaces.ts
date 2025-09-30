// Technical Requirements TypeScript Interfaces
// Maps to schemas/technical-requirements.schema.json

// ============================================================================
// Main Document Interface
// ============================================================================

export interface TechnicalRequirementsDocument {
  _id?: string;
  metadata: Metadata;
  assumptions: string[];
  problemSolutionContext: ProblemSolutionContext;
  securityAuthentication: SecurityAuthentication;
  serviceDependencies: ServiceDependencies;
  healthcareStandards: HealthcareStandards;
  workflowOrchestration: WorkflowOrchestration;
  eventsNotifications: EventsNotifications;
  uiTechnicalRequirements: UiTechnicalRequirements;
  performanceScale: PerformanceScale;
  testingQuality: TestingQuality;
  risksMitigations: RisksMitigations;
  openQuestions: OpenQuestions;
  createdAt?: Date;
  updatedAt?: Date;
}

// ============================================================================
// Metadata Section
// ============================================================================

export interface Metadata {
  feature: string;
  purpose: string;
  targetRelease: string;
  businessRulesDocument?: string | null;
  productRequirements?: string | null;
  status: 'Draft' | 'Review' | 'Approved' | 'Final';
  created: string | null;
  approved?: string | null;
  technicalLead: string;
  productManager: string;
}

// ============================================================================
// Problem Solution Context Section
// ============================================================================

export interface ProblemSolutionContext {
  businessProblem: string;
  highLevelTechnicalApproach: string;
  keyTechnicalChallenges: string;
  solutionArchitecture: string;
}

// ============================================================================
// Security Authentication Section
// ============================================================================

export interface SecurityAuthentication {
  oauth2Scopes: OAuth2Scope[];
  roleBasedAccessControls: RoleBasedAccessControl[];
}

export interface OAuth2Scope {
  scope: string; // Pattern: ^(patient|user|system)/[A-Za-z]+\\.(read|write|rs|cruds|\\*)$
  purpose: string;
  userRoles: string[];
}

export interface RoleBasedAccessControl {
  userRole: string;
  controlName: string;
  dataResource: string;
  accessLevel: 'Read' | 'Write' | 'Full';
  contextRestrictions: string;
  requiredScope: string;
}

// ============================================================================
// Service Dependencies Section
// ============================================================================

export interface ServiceDependencies {
  internalServices: InternalService[];
  externalIntegrations: ExternalIntegrations;
  graphqlRequirements: GraphqlRequirements;
}

export interface InternalService {
  service: string;
  fhirEndpoint: string; // Pattern: ^(GET|POST|PUT|DELETE) /fhir/
  purpose: string;
}

export interface ExternalIntegrations {
  outgoingEndpoints: OutgoingEndpoint[];
  incomingEndpoints: IncomingEndpoint[];
}

export interface OutgoingEndpoint {
  system: string;
  endpoint: string;
  type: 'External' | 'Acquisition' | 'Legacy';
  apiType: 'REST' | 'Kafka' | 'GraphQL' | 'SOAP';
  authentication: string;
  purpose: string;
}

export interface IncomingEndpoint {
  system: string;
  endpoint: string;
  type: 'External' | 'Acquisition' | 'Legacy';
  apiType: 'Webhook' | 'Kafka' | 'WebSocket';
  authentication: string;
  purpose: string;
}

export interface GraphqlRequirements {
  requiredQueries: GraphqlQuery[];
  requiredMutations: GraphqlMutation[];
}

export interface GraphqlQuery {
  queryName: string;
  purpose: string;
  dataResources: string;
  operationType: 'FHIR Read' | 'FHIR Search' | 'Non-FHIR';
}

export interface GraphqlMutation {
  mutationName: string;
  purpose: string;
  operation: string;
  operationType: 'FHIR Create' | 'FHIR Update' | 'FHIR Delete' | 'Non-FHIR';
}

// ============================================================================
// Healthcare Standards Section
// ============================================================================

export interface HealthcareStandards {
  fhirResourceMapping: FhirResourceMapping[];
}

export interface FhirResourceMapping {
  useCase: string;
  fhirResource: string;
  profile: string;
}

// ============================================================================
// Workflow Orchestration Section
// ============================================================================

export interface WorkflowOrchestration {
  workflowDefinitions: WorkflowDefinition[];
  workflowDetails: WorkflowDetail[];
  decisionTables: DecisionTable[];
}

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

export interface WorkflowDetail {
  workflowName: string;
  steps: WorkflowStep[];
}

export interface WorkflowStep {
  action: string;
  actor: string;
  errorHandling?: string | null;
}

export interface DecisionTable {
  tableName: string;
  inputs: string[];
  outputs: string[];
  rules: DecisionRule[];
}

export interface DecisionRule {
  inputs: (string | number | boolean)[];
  outputs: (string | number | boolean | null)[];
  action: string;
}

// ============================================================================
// Events Notifications Section
// ============================================================================

export interface EventsNotifications {
  entityLifecycleEvents: EntityLifecycleEvent[];
}

export interface EntityLifecycleEvent {
  eventName: string; // Pattern: ^[a-z]+\\.[a-z]+(\\.[a-z]+)?$
  primaryResource: string;
  triggerCondition: string;
  eventPayload: string;
  interaction: 'Create' | 'Update' | 'Delete' | 'N/A';
  fhirPathExpression?: string | null;
}

// ============================================================================
// UI Technical Requirements Section
// ============================================================================

export interface UiTechnicalRequirements {
  screenSpecs: ScreenSpec[];
  componentSpecs: ComponentSpec[];
  notificationSpecs: NotificationSpec[];
  generatedDocumentSpecs?: GeneratedDocumentSpec[] | string;
}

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

// ============================================================================
// Performance Scale Section
// ============================================================================

export interface PerformanceScale {
  performanceTargets: PerformanceTarget[];
  loadProjections: LoadProjection[];
  dataRetention: DataRetention[];
  growthProjections: GrowthProjection[];
}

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

// ============================================================================
// Testing Quality Section
// ============================================================================

export interface TestingQuality {
  testScenarios: TestScenario[];
  productionSmokeTests: ProductionSmokeTest[];
  monitoringAlerting: MonitoringAlert[];
}

export interface TestScenario {
  feature: string;
  scenarios: Scenario[];
}

export interface Scenario {
  name: string;
  type: 'Happy Path' | 'Failure';
  given: string[];
  when: string[];
  then: string[];
}

export interface ProductionSmokeTest {
  workflow: string;
  reason: string;
  keyChecks: string;
}

export interface MonitoringAlert {
  metric: string;
  alertThreshold: string;
  action: string;
}

// ============================================================================
// Risks Mitigations Section
// ============================================================================

export interface RisksMitigations {
  technicalRisks: TechnicalRisk[];
}

export interface TechnicalRisk {
  risk: string;
  identifiedBy: 'Product' | 'Technology' | 'Other';
  impact: 'Low' | 'Medium' | 'High' | 'Critical';
  probability: 'Low' | 'Medium' | 'High';
  mitigationStrategy: string;
}

// ============================================================================
// Open Questions Section
// ============================================================================

export interface OpenQuestions {
  architectureQuestions: ArchitectureQuestion[];
}

export interface ArchitectureQuestion {
  question: string;
  impactOnArchitecture: string;
  sizingImpact: 'Small' | 'Medium' | 'Large';
  needByWhen: string;
  answer?: string | null;
  answeredBy?: string | null;
  answeredOn?: string | null;
}
