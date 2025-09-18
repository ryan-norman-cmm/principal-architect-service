import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { Document } from 'mongoose';

export type TechnicalRequirementDocument = TechnicalRequirement & Document;

// Original enums - kept for backward compatibility
export enum Priority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export enum Status {
  DRAFT = 'draft',
  ACTIVE = 'active',
  COMPLETED = 'completed',
  DEPRECATED = 'deprecated',
}

// Extended enums for comprehensive requirements
export enum RequirementStatus {
  DRAFT = 'Draft',
  IN_REVIEW = 'In Review',
  APPROVED = 'Approved',
  IMPLEMENTED = 'Implemented',
}

export enum AssumptionCategory {
  TECHNICAL = 'Technical',
  BUSINESS = 'Business',
  INTEGRATION = 'Integration',
  DATA = 'Data',
  SECURITY = 'Security',
}

export enum RiskLevel {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
}

export enum AccessLevel {
  FULL = 'Full',
  WRITE = 'Write',
  READ = 'Read',
  NONE = 'None',
}

export enum HttpMethod {
  GET = 'GET',
  POST = 'POST',
  PUT = 'PUT',
  DELETE = 'DELETE',
  PATCH = 'PATCH',
}

export enum IntegrationType {
  EXTERNAL = 'External',
  ACQUISITION = 'Acquisition',
  LEGACY = 'Legacy',
}

export enum ApiType {
  REST = 'REST',
  KAFKA = 'Kafka',
  WEBHOOK = 'Webhook',
}

export enum FhirOperationType {
  FHIR_SEARCH = 'FHIR Search',
  FHIR_READ = 'FHIR Read',
  FHIR_OPERATION = 'FHIR Operation',
  FHIR_CREATE = 'FHIR Create',
  FHIR_UPDATE = 'FHIR Update',
  FHIR_DELETE = 'FHIR Delete',
}

export enum WorkflowType {
  SERVICE_TASK = 'Service Task',
  SEQUENTIAL = 'Sequential',
  PARALLEL = 'Parallel',
  EVENT_DRIVEN = 'Event-Driven',
}

export enum ErrorStrategy {
  RETRY = 'Retry',
  FALLBACK = 'Fallback',
  ABORT = 'Abort',
  COMPENSATE = 'Compensate',
}

export enum EventInteraction {
  CREATE = 'Create',
  UPDATE = 'Update',
  DELETE = 'Delete',
  READ = 'Read',
}

export enum EventReliability {
  AT_LEAST_ONCE = 'At-Least-Once',
  AT_MOST_ONCE = 'At-Most-Once',
  EXACTLY_ONCE = 'Exactly-Once',
}

export enum TestType {
  HAPPY_PATH = 'Happy Path',
  FAILURE_SCENARIO = 'Failure Scenario',
  EDGE_CASE = 'Edge Case',
  PERFORMANCE_TEST = 'Performance Test',
}

export enum TestPriority {
  CRITICAL = 'Critical',
  HIGH = 'High',
  MEDIUM = 'Medium',
  LOW = 'Low',
}

export enum Impact {
  CRITICAL = 'Critical',
  HIGH = 'High',
  MEDIUM = 'Medium',
  LOW = 'Low',
}

export enum Probability {
  HIGH = 'High',
  MEDIUM = 'Medium',
  LOW = 'Low',
}

export enum RiskStatus {
  OPEN = 'Open',
  IN_PROGRESS = 'In Progress',
  MITIGATED = 'Mitigated',
  ACCEPTED = 'Accepted',
}

export enum SizingImpact {
  LARGE = 'Large',
  MEDIUM = 'Medium',
  SMALL = 'Small',
}

// Subdocument schemas for complex nested data
@Schema()
export class MetadataSchema {
  @Prop({ type: String })
  feature?: string;

  @Prop({ type: String })
  purpose?: string;

  @Prop({ type: String })
  targetRelease?: string;

  @Prop({ type: String, enum: Object.values(RequirementStatus) })
  requirementStatus?: RequirementStatus;

  @Prop({ type: Date })
  approved?: Date;

  @Prop({ type: String })
  technicalLead?: string;

  @Prop({ type: String })
  productManager?: string;
}

@Schema()
export class ProblemContextSchema {
  @Prop({ type: String })
  businessProblem?: string;

  @Prop({ type: String })
  technicalApproach?: string;

  @Prop({ type: String })
  keyChallenges?: string;

  @Prop({ type: String })
  solutionArchitecture?: string;
}

@Schema()
export class AssumptionSchema {
  @Prop({ type: String })
  description?: string;

  @Prop({ type: String, enum: Object.values(AssumptionCategory) })
  category?: AssumptionCategory;

  @Prop({ type: String, enum: Object.values(RiskLevel) })
  riskLevel?: RiskLevel;
}

@Schema()
export class OAuth2ScopeSchema {
  @Prop({ type: String })
  scope?: string;

  @Prop({ type: String })
  purpose?: string;

  @Prop({ type: [String] })
  userRoles?: string[];
}

@Schema()
export class RoleBasedAccessSchema {
  @Prop({ type: String })
  userRole?: string;

  @Prop({ type: String })
  controlName?: string;

  @Prop({ type: String })
  dataResource?: string;

  @Prop({ type: String, enum: Object.values(AccessLevel) })
  accessLevel?: AccessLevel;

  @Prop({ type: String })
  contextRestrictions?: string;

  @Prop({ type: String })
  requiredScope?: string;
}

@Schema()
export class SecuritySchema {
  @Prop({ type: [OAuth2ScopeSchema] })
  oauth2Scopes?: OAuth2ScopeSchema[];

  @Prop({ type: [RoleBasedAccessSchema] })
  roleBasedAccess?: RoleBasedAccessSchema[];
}

@Schema()
export class InternalServiceSchema {
  @Prop({ type: String })
  service?: string;

  @Prop({ type: String })
  endpoint?: string;

  @Prop({ type: String })
  purpose?: string;

  @Prop({ type: String, enum: Object.values(HttpMethod) })
  method?: HttpMethod;

  @Prop({ type: Boolean })
  required?: boolean;

  @Prop({ type: Number })
  timeout?: number;
}

@Schema()
export class ExternalEndpointSchema {
  @Prop({ type: String })
  system?: string;

  @Prop({ type: String })
  endpoint?: string;

  @Prop({ type: String, enum: Object.values(IntegrationType) })
  type?: IntegrationType;

  @Prop({ type: String, enum: Object.values(ApiType) })
  apiType?: ApiType;

  @Prop({ type: String })
  authentication?: string;

  @Prop({ type: String })
  purpose?: string;
}

@Schema()
export class ExternalIntegrationsSchema {
  @Prop({ type: [ExternalEndpointSchema] })
  outgoingEndpoints?: ExternalEndpointSchema[];

  @Prop({ type: [ExternalEndpointSchema] })
  incomingEndpoints?: ExternalEndpointSchema[];
}

@Schema()
export class ServiceDependenciesSchema {
  @Prop({ type: [InternalServiceSchema] })
  internalServices?: InternalServiceSchema[];

  @Prop({ type: ExternalIntegrationsSchema })
  externalIntegrations?: ExternalIntegrationsSchema;
}

@Schema()
export class GraphQLQuerySchema {
  @Prop({ type: String })
  queryName?: string;

  @Prop({ type: String })
  purpose?: string;

  @Prop({ type: [String] })
  dataResources?: string[];

  @Prop({ type: String, enum: Object.values(FhirOperationType) })
  operationType?: FhirOperationType;
}

@Schema()
export class GraphQLMutationSchema {
  @Prop({ type: String })
  mutationName?: string;

  @Prop({ type: String })
  purpose?: string;

  @Prop({ type: String })
  operation?: string;

  @Prop({ type: String, enum: Object.values(FhirOperationType) })
  operationType?: FhirOperationType;
}

@Schema()
export class GraphQLRequirementsSchema {
  @Prop({ type: [GraphQLQuerySchema] })
  queries?: GraphQLQuerySchema[];

  @Prop({ type: [GraphQLMutationSchema] })
  mutations?: GraphQLMutationSchema[];
}

@Schema()
export class FhirMappingSchema {
  @Prop({ type: String })
  useCase?: string;

  @Prop({ type: String })
  fhirResource?: string;

  @Prop({ type: String })
  profile?: string;

  @Prop({ type: String })
  customization?: string;

  @Prop({ type: [String] })
  requiredElements?: string[];
}

@Schema()
export class WorkflowActivitySchema {
  @Prop({ type: String })
  action?: string;

  @Prop({ type: String })
  actor?: string;

  @Prop({ type: String })
  errorHandling?: string;

  @Prop({ type: Number })
  timeout?: number;

  @Prop({ type: Number })
  retries?: number;
}

@Schema()
export class DecisionRuleSchema {
  @Prop({ type: String })
  condition?: string;

  @Prop({ type: String })
  result?: string;
}

@Schema()
export class WorkflowDecisionSchema {
  @Prop({ type: String })
  name?: string;

  @Prop({ type: [String] })
  inputs?: string[];

  @Prop({ type: [String] })
  outputs?: string[];

  @Prop({ type: [DecisionRuleSchema] })
  rules?: DecisionRuleSchema[];
}

@Schema()
export class WorkflowErrorHandlingSchema {
  @Prop({ type: String })
  errorType?: string;

  @Prop({ type: String, enum: Object.values(ErrorStrategy) })
  strategy?: ErrorStrategy;

  @Prop({ type: String })
  fallback?: string;
}

@Schema()
export class WorkflowSchema {
  @Prop({ type: String })
  workflowName?: string;

  @Prop({ type: String, enum: Object.values(WorkflowType) })
  workflowType?: WorkflowType;

  @Prop({ type: [WorkflowActivitySchema] })
  activities?: WorkflowActivitySchema[];

  @Prop({ type: [WorkflowDecisionSchema] })
  decisions?: WorkflowDecisionSchema[];

  @Prop({ type: [WorkflowErrorHandlingSchema] })
  errorHandling?: WorkflowErrorHandlingSchema[];
}

@Schema()
export class EventSchema {
  @Prop({ type: String })
  eventName?: string;

  @Prop({ type: String })
  primaryResource?: string;

  @Prop({ type: String })
  triggerCondition?: string;

  @Prop({ type: String })
  eventPayload?: string;

  @Prop({ type: String, enum: Object.values(EventInteraction) })
  interaction?: EventInteraction;

  @Prop({ type: String })
  fhirPathExpression?: string;

  @Prop({ type: String })
  retentionPeriod?: string;

  @Prop({ type: String, enum: Object.values(EventReliability) })
  reliability?: EventReliability;
}

@Schema()
export class UIScreenSchema {
  @Prop({ type: String })
  name?: string;

  @Prop({ type: String })
  purpose?: string;

  @Prop({ type: [String] })
  components?: string[];

  @Prop({ type: String })
  performanceTarget?: string;

  @Prop({ type: String })
  accessControl?: string;

  @Prop({ type: Boolean })
  mobileSupport?: boolean;
}

@Schema()
export class UIComponentSchema {
  @Prop({ type: String })
  name?: string;

  @Prop({ type: String })
  purpose?: string;

  @Prop({ type: [String] })
  screens?: string[];

  @Prop({ type: [String] })
  dataElements?: string[];

  @Prop({ type: [String] })
  userActions?: string[];

  @Prop({ type: String })
  note?: string;

  @Prop({ type: String })
  accessibility?: string;
}

@Schema()
export class UIRequirementsSchema {
  @Prop({ type: [UIScreenSchema] })
  screens?: UIScreenSchema[];

  @Prop({ type: [UIComponentSchema] })
  components?: UIComponentSchema[];
}

@Schema()
export class PerformanceTargetSchema {
  @Prop({ type: String })
  userAction?: string;

  @Prop({ type: String })
  p50Target?: string;

  @Prop({ type: String })
  p99Target?: string;

  @Prop({ type: String })
  notes?: string;

  @Prop({ type: String })
  sla?: string;
}

@Schema()
export class LoadProjectionSchema {
  @Prop({ type: String })
  metric?: string;

  @Prop({ type: String })
  projectedVolume?: string;

  @Prop({ type: String })
  peak?: string;

  @Prop({ type: String })
  notes?: string;
}

@Schema()
export class DataRetentionSchema {
  @Prop({ type: String })
  dataType?: string;

  @Prop({ type: String })
  retentionPeriod?: string;

  @Prop({ type: String })
  archivalStrategy?: string;

  @Prop({ type: String })
  notes?: string;

  @Prop({ type: String })
  compliance?: string;
}

@Schema()
export class GrowthProjectionSchema {
  @Prop({ type: String })
  data?: string;

  @Prop({ type: String })
  storageGrowthRate?: string;

  @Prop({ type: String })
  hotStorageRequirement?: string;

  @Prop({ type: String })
  annualColdStorageRequirement?: string;

  @Prop({ type: String })
  notes?: string;
}

@Schema()
export class PerformanceSchema {
  @Prop({ type: [PerformanceTargetSchema] })
  performanceTargets?: PerformanceTargetSchema[];

  @Prop({ type: [LoadProjectionSchema] })
  loadProjections?: LoadProjectionSchema[];

  @Prop({ type: [DataRetentionSchema] })
  dataRetention?: DataRetentionSchema[];

  @Prop({ type: [GrowthProjectionSchema] })
  growthProjections?: GrowthProjectionSchema[];
}

@Schema()
export class TestScenarioSchema {
  @Prop({ type: String, enum: Object.values(TestType) })
  type?: TestType;

  @Prop({ type: String })
  description?: string;

  @Prop({ type: [String] })
  steps?: string[];

  @Prop({ type: String })
  expectedOutcome?: string;

  @Prop({ type: String, enum: Object.values(TestPriority) })
  priority?: TestPriority;
}

@Schema()
export class TestFeatureSchema {
  @Prop({ type: String })
  feature?: string;

  @Prop({ type: [TestScenarioSchema] })
  scenarios?: TestScenarioSchema[];
}

@Schema()
export class SmokeTestSchema {
  @Prop({ type: String })
  workflow?: string;

  @Prop({ type: String })
  reason?: string;

  @Prop({ type: [String] })
  keyChecks?: string[];

  @Prop({ type: String })
  frequency?: string;

  @Prop({ type: String })
  environment?: string;
}

@Schema()
export class MonitoringSchema {
  @Prop({ type: String })
  metric?: string;

  @Prop({ type: String })
  alertThreshold?: string;

  @Prop({ type: String })
  action?: string;

  @Prop({ type: String, enum: Object.values(TestPriority) })
  severity?: TestPriority;

  @Prop({ type: String })
  escalation?: string;
}

@Schema()
export class TestingSchema {
  @Prop({ type: [TestFeatureSchema] })
  testScenarios?: TestFeatureSchema[];

  @Prop({ type: [SmokeTestSchema] })
  smokeTests?: SmokeTestSchema[];

  @Prop({ type: [MonitoringSchema] })
  monitoring?: MonitoringSchema[];
}

@Schema()
export class RiskSchema {
  @Prop({ type: String })
  risk?: string;

  @Prop({ type: String })
  identifiedBy?: string;

  @Prop({ type: String, enum: Object.values(Impact) })
  impact?: Impact;

  @Prop({ type: String, enum: Object.values(Probability) })
  probability?: Probability;

  @Prop({ type: String })
  mitigationStrategy?: string;

  @Prop({ type: String })
  owner?: string;

  @Prop({ type: Date })
  dueDate?: Date;

  @Prop({ type: String, enum: Object.values(RiskStatus) })
  riskStatus?: RiskStatus;
}

@Schema()
export class OpenQuestionSchema {
  @Prop({ type: String })
  question?: string;

  @Prop({ type: String })
  impactOnArchitecture?: string;

  @Prop({ type: String, enum: Object.values(SizingImpact) })
  sizingImpact?: SizingImpact;

  @Prop({ type: String })
  needByWhen?: string;

  @Prop({ type: String })
  answer?: string;

  @Prop({ type: String })
  answeredBy?: string;

  @Prop({ type: Date })
  answeredOn?: Date;

  @Prop({ type: String, enum: Object.values(TestPriority) })
  questionPriority?: TestPriority;
}

// Main schema - extended to include all comprehensive data
@Schema({ timestamps: true })
export class TechnicalRequirement {
  // Core technical requirement fields
  @Prop({ type: String, required: true, trim: true })
  title!: string;

  @Prop({ type: String, required: true, trim: true })
  description!: string;

  @Prop({
    type: String,
    enum: Object.values(Priority),
    default: Priority.MEDIUM,
  })
  priority!: Priority;

  @Prop({
    type: String,
    enum: Object.values(Status),
    default: Status.DRAFT,
  })
  status!: Status;

  @Prop({ type: String, trim: true })
  projectId?: string;

  // Comprehensive fields - core fields are required
  @Prop({ type: MetadataSchema, required: true })
  metadata!: MetadataSchema;

  @Prop({ type: ProblemContextSchema, required: true })
  problemContext!: ProblemContextSchema;

  @Prop({ type: [AssumptionSchema] })
  assumptions?: AssumptionSchema[];

  @Prop({ type: SecuritySchema, required: true })
  security!: SecuritySchema;

  @Prop({ type: ServiceDependenciesSchema })
  serviceDependencies?: ServiceDependenciesSchema;

  @Prop({ type: GraphQLRequirementsSchema })
  graphqlRequirements?: GraphQLRequirementsSchema;

  @Prop({ type: [FhirMappingSchema] })
  fhirMapping?: FhirMappingSchema[];

  @Prop({ type: [WorkflowSchema] })
  workflows?: WorkflowSchema[];

  @Prop({ type: [EventSchema] })
  events?: EventSchema[];

  @Prop({ type: UIRequirementsSchema })
  uiRequirements?: UIRequirementsSchema;

  @Prop({ type: PerformanceSchema })
  performance?: PerformanceSchema;

  @Prop({ type: TestingSchema })
  testing?: TestingSchema;

  @Prop({ type: [RiskSchema] })
  risks?: RiskSchema[];

  @Prop({ type: [OpenQuestionSchema] })
  openQuestions?: OpenQuestionSchema[];
}

export const TechnicalRequirementSchema =
  SchemaFactory.createForClass(TechnicalRequirement);
