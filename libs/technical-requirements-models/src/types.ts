// Technical Requirements Types - Shared interfaces

import type {
  Priority,
  Status,
  RequirementStatus,
  AssumptionCategory,
  RiskLevel,
  AccessLevel,
  HttpMethod,
  IntegrationType,
  ApiType,
  FhirOperationType,
  WorkflowType,
  ErrorStrategy,
  EventInteraction,
  EventReliability,
  TestType,
  TestPriority,
  Impact,
  Probability,
  RiskStatus,
  SizingImpact,
} from './enums';

// Core metadata interface
export interface Metadata {
  feature?: string;
  purpose?: string;
  targetRelease?: string;
  requirementStatus?: RequirementStatus;
  approved?: Date | string;
  technicalLead?: string;
  productManager?: string;
}

// Problem context interface
export interface ProblemContext {
  businessProblem?: string;
  technicalApproach?: string;
  keyChallenges?: string;
  solutionArchitecture?: string;
}

// Assumption interface
export interface Assumption {
  description?: string;
  category?: AssumptionCategory;
  riskLevel?: RiskLevel;
}

// OAuth2 scope interface
export interface OAuth2Scope {
  scope?: string;
  purpose?: string;
  userRoles?: string[];
}

// Role-based access interface
export interface RoleBasedAccess {
  userRole?: string;
  controlName?: string;
  dataResource?: string;
  accessLevel?: AccessLevel;
  contextRestrictions?: string;
  requiredScope?: string;
}

// Security interface
export interface Security {
  oauth2Scopes?: OAuth2Scope[];
  roleBasedAccess?: RoleBasedAccess[];
}

// Service Dependencies interfaces
export interface InternalService {
  service?: string;
  endpoint?: string;
  purpose?: string;
  method?: HttpMethod;
  required?: boolean;
  timeout?: number;
}

export interface ExternalEndpoint {
  system?: string;
  endpoint?: string;
  type?: IntegrationType;
  apiType?: ApiType;
  authentication?: string;
  purpose?: string;
}

export interface ExternalIntegrations {
  outgoingEndpoints?: ExternalEndpoint[];
  incomingEndpoints?: ExternalEndpoint[];
}

export interface ServiceDependencies {
  internalServices?: InternalService[];
  externalIntegrations?: ExternalIntegrations;
}

// GraphQL interfaces
export interface GraphQLQuery {
  queryName?: string;
  purpose?: string;
  dataResources?: string[];
  operationType?: FhirOperationType;
}

export interface GraphQLMutation {
  mutationName?: string;
  purpose?: string;
  operation?: string;
  operationType?: FhirOperationType;
}

export interface GraphQLRequirements {
  queries?: GraphQLQuery[];
  mutations?: GraphQLMutation[];
}

// FHIR interfaces
export interface FhirMapping {
  useCase?: string;
  fhirResource?: string;
  profile?: string;
  customization?: string;
  requiredElements?: string[];
}

// Workflow interfaces
export interface WorkflowActivity {
  action?: string;
  actor?: string;
  errorHandling?: string;
  timeout?: number;
  retries?: number;
}

export interface DecisionRule {
  condition?: string;
  result?: string;
}

export interface WorkflowDecision {
  name?: string;
  inputs?: string[];
  outputs?: string[];
  rules?: DecisionRule[];
}

export interface WorkflowErrorHandling {
  errorType?: string;
  strategy?: ErrorStrategy;
  fallback?: string;
}

export interface Workflow {
  workflowName?: string;
  workflowType?: WorkflowType;
  activities?: WorkflowActivity[];
  decisions?: WorkflowDecision[];
  errorHandling?: WorkflowErrorHandling[];
}

// Event interfaces
export interface Event {
  eventName?: string;
  primaryResource?: string;
  triggerCondition?: string;
  eventPayload?: string;
  interaction?: EventInteraction;
  fhirPathExpression?: string;
  retentionPeriod?: string;
  reliability?: EventReliability;
}

// UI interfaces
export interface UIScreen {
  name?: string;
  purpose?: string;
  components?: string[];
  performanceTarget?: string;
  accessControl?: string;
  mobileSupport?: boolean;
}

export interface UIComponent {
  name?: string;
  purpose?: string;
  screens?: string[];
  dataElements?: string[];
  userActions?: string[];
  note?: string;
  accessibility?: string;
}

export interface UIRequirements {
  screens?: UIScreen[];
  components?: UIComponent[];
}

// Performance interfaces
export interface PerformanceTarget {
  userAction?: string;
  p50Target?: string;
  p99Target?: string;
  notes?: string;
  sla?: string;
}

export interface LoadProjection {
  metric?: string;
  projectedVolume?: string;
  peak?: string;
  notes?: string;
}

export interface DataRetention {
  dataType?: string;
  retentionPeriod?: string;
  archivalStrategy?: string;
  notes?: string;
  compliance?: string;
}

export interface GrowthProjection {
  data?: string;
  storageGrowthRate?: string;
  hotStorageRequirement?: string;
  annualColdStorageRequirement?: string;
  notes?: string;
}

export interface Performance {
  performanceTargets?: PerformanceTarget[];
  loadProjections?: LoadProjection[];
  dataRetention?: DataRetention[];
  growthProjections?: GrowthProjection[];
}

// Testing interfaces
export interface TestScenario {
  type?: TestType;
  description?: string;
  steps?: string[];
  expectedOutcome?: string;
  priority?: TestPriority;
}

export interface TestFeature {
  feature?: string;
  scenarios?: TestScenario[];
}

export interface SmokeTest {
  workflow?: string;
  reason?: string;
  keyChecks?: string[];
  frequency?: string;
  environment?: string;
}

export interface Monitoring {
  metric?: string;
  alertThreshold?: string;
  action?: string;
  severity?: TestPriority;
  escalation?: string;
}

export interface Testing {
  testScenarios?: TestFeature[];
  smokeTests?: SmokeTest[];
  monitoring?: Monitoring[];
}

// Risk interfaces
export interface Risk {
  risk?: string;
  identifiedBy?: string;
  impact?: Impact;
  probability?: Probability;
  mitigationStrategy?: string;
  owner?: string;
  dueDate?: Date;
  riskStatus?: RiskStatus;
}

// Open Questions interface
export interface OpenQuestion {
  question?: string;
  impactOnArchitecture?: string;
  sizingImpact?: SizingImpact;
  needByWhen?: string;
  answer?: string;
  answeredBy?: string;
  answeredOn?: Date;
  questionPriority?: TestPriority;
}

// Main technical requirement interface
export interface TechnicalRequirement {
  // Core required fields
  _id?: string;
  title: string;
  description: string;
  priority?: Priority;
  status?: Status;
  projectId?: string;
  metadata: Metadata;

  // Problem context (support both naming conventions)
  problemContext?: ProblemContext;
  problemSolutionContext?: ProblemContext;

  // Assumptions (support both simple and structured)
  assumptionsSimple?: string[];
  assumptions?: Assumption[];

  // Security (support both naming conventions)
  security?: Security;
  securityAuthentication?: Security;

  // Service dependencies and integrations
  serviceDependencies?: ServiceDependencies;
  graphqlRequirements?: GraphQLRequirements;

  // Healthcare standards (flexible object for complex data)
  healthcareStandards?: unknown;

  // Workflow orchestration
  workflowOrchestration?: unknown;

  // Events and notifications
  eventsNotifications?: unknown;

  // UI technical requirements
  uiTechnicalRequirements?: unknown;

  // Performance and scale
  performanceScale?: unknown;

  // Testing quality
  testingQuality?: unknown;

  // Risks and mitigations
  risksMitigations?: unknown;

  // Open questions (support both formats)
  openQuestions?: OpenQuestion[];
  openQuestionsStructured?: unknown;

  // Legacy structured fields for backward compatibility
  fhirMapping?: FhirMapping[];
  workflows?: Workflow[];
  events?: Event[];
  uiRequirements?: UIRequirements;
  performance?: Performance;
  testing?: Testing;
  risks?: Risk[];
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
