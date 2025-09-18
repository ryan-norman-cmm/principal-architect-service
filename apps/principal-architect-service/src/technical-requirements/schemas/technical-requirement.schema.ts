import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { Document } from 'mongoose';

// Import enums from shared library (single source of truth)
import {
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
} from '@principal-architect-service/technical-requirements-models';

// Re-export for backward compatibility
export {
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
};

export type TechnicalRequirementDocument = TechnicalRequirement & Document;

// Comprehensive schema subdocuments - updated for required fields
@Schema()
export class MetadataSchema {
  @Prop({ type: String, required: true })
  feature!: string;

  @Prop({ type: String, required: true })
  purpose!: string;

  @Prop({ type: String, required: true })
  targetRelease!: string;

  @Prop({ type: String })
  businessRulesDocument?: string;

  @Prop({ type: String })
  productRequirements?: string;

  @Prop({
    type: String,
    enum: ['Draft', 'Review', 'Approved', 'Final'],
    required: true,
  })
  status!: string;

  @Prop({ type: String, required: true })
  created!: string; // date format

  @Prop({ type: String })
  approved?: string; // date format

  @Prop({ type: String, required: true })
  technicalLead!: string;

  @Prop({ type: String, required: true })
  productManager!: string;
}

@Schema()
export class ProblemSolutionContextSchema {
  @Prop({ type: String, required: true })
  businessProblem!: string;

  @Prop({ type: String, required: true })
  highLevelTechnicalApproach!: string;

  @Prop({ type: String, required: true })
  keyTechnicalChallenges!: string;

  @Prop({ type: String, required: true })
  solutionArchitecture!: string;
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
  @Prop({
    type: String,
    required: true,
    match: /^(patient|user|system)\/[A-Za-z]+\.(read|write|rs|cruds|\*)$/,
  })
  scope!: string;

  @Prop({ type: String, required: true })
  purpose!: string;

  @Prop({ type: [String], required: true })
  userRoles!: string[];
}

@Schema()
export class RoleBasedAccessSchema {
  @Prop({ type: String, required: true })
  userRole!: string;

  @Prop({ type: String, required: true })
  controlName!: string;

  @Prop({ type: String, required: true })
  dataResource!: string;

  @Prop({ type: String, enum: ['Read', 'Write', 'Full'], required: true })
  accessLevel!: string;

  @Prop({ type: String, required: true })
  contextRestrictions!: string;

  @Prop({ type: String, required: true })
  requiredScope!: string;
}

@Schema()
export class SecurityAuthenticationSchema {
  @Prop({ type: [OAuth2ScopeSchema], required: true })
  oauth2Scopes!: OAuth2ScopeSchema[];

  @Prop({ type: [RoleBasedAccessSchema], required: true })
  roleBasedAccessControls!: RoleBasedAccessSchema[];
}

@Schema()
export class InternalServiceSchema {
  @Prop({ type: String, required: true })
  service!: string;

  @Prop({
    type: String,
    required: true,
    match: /^(GET|POST|PUT|DELETE) \/fhir\//,
  })
  fhirEndpoint!: string;

  @Prop({ type: String, required: true })
  purpose!: string;
}

@Schema()
export class ExternalEndpointSchema {
  @Prop({ type: String, required: true })
  system!: string;

  @Prop({ type: String, required: true })
  endpoint!: string;

  @Prop({
    type: String,
    enum: ['External', 'Acquisition', 'Legacy'],
    required: true,
  })
  type!: string;

  @Prop({
    type: String,
    enum: ['REST', 'Kafka', 'GraphQL', 'SOAP', 'Webhook', 'WebSocket'],
    required: true,
  })
  apiType!: string;

  @Prop({ type: String, required: true })
  authentication!: string;

  @Prop({ type: String, required: true })
  purpose!: string;
}

@Schema()
export class ExternalIntegrationsSchema {
  @Prop({ type: [ExternalEndpointSchema], required: true })
  outgoingEndpoints!: ExternalEndpointSchema[];

  @Prop({ type: [ExternalEndpointSchema], required: true })
  incomingEndpoints!: ExternalEndpointSchema[];
}

// GraphQL schemas - defined before ServiceDependenciesSchema
@Schema()
export class GraphQLQuerySchema {
  @Prop({ type: String, required: true })
  queryName!: string;

  @Prop({ type: String, required: true })
  purpose!: string;

  @Prop({ type: String, required: true })
  dataResources!: string;

  @Prop({
    type: String,
    enum: ['FHIR Read', 'FHIR Search', 'Non-FHIR'],
    required: true,
  })
  operationType!: string;
}

@Schema()
export class GraphQLMutationSchema {
  @Prop({ type: String, required: true })
  mutationName!: string;

  @Prop({ type: String, required: true })
  purpose!: string;

  @Prop({ type: String, required: true })
  operation!: string;

  @Prop({
    type: String,
    enum: ['FHIR Create', 'FHIR Update', 'FHIR Delete', 'Non-FHIR'],
    required: true,
  })
  operationType!: string;
}

@Schema()
export class GraphQLRequirementsSchema {
  @Prop({ type: [GraphQLQuerySchema], required: true })
  requiredQueries!: GraphQLQuerySchema[];

  @Prop({ type: [GraphQLMutationSchema], required: true })
  requiredMutations!: GraphQLMutationSchema[];
}

@Schema()
export class ServiceDependenciesSchema {
  @Prop({ type: [InternalServiceSchema], required: true })
  internalServices!: InternalServiceSchema[];

  @Prop({ type: ExternalIntegrationsSchema, required: true })
  externalIntegrations!: ExternalIntegrationsSchema;

  @Prop({ type: GraphQLRequirementsSchema, required: true })
  graphqlRequirements!: GraphQLRequirementsSchema;
}

@Schema()
export class FhirResourceMappingSchema {
  @Prop({ type: String, required: true })
  useCase!: string;

  @Prop({ type: String, required: true })
  fhirResource!: string;

  @Prop({ type: String, required: true })
  profile!: string;
}

@Schema()
export class HealthcareStandardsSchema {
  @Prop({ type: [FhirResourceMappingSchema], required: true })
  fhirResourceMapping!: FhirResourceMappingSchema[];
}

// Workflow Orchestration schemas
@Schema()
export class WorkflowDefinitionSchema {
  @Prop({ type: String, required: true })
  workflowName!: string;

  @Prop({
    type: String,
    enum: [
      'Saga/Compensation',
      'State Machine',
      'Sequential',
      'Service Task',
      'Event-Driven',
      'Human-Centric',
    ],
    required: true,
  })
  workflowType!: string;

  @Prop({ type: String, required: true })
  bpmElements!: string;

  @Prop({ type: String, required: true })
  dmnTables!: string;

  @Prop({ type: String, required: true })
  externalCalls!: string;

  @Prop({ type: String, required: true })
  humanTasks!: string;

  @Prop({ type: String, required: true })
  errorPaths!: string;
}

@Schema()
export class WorkflowStepSchema {
  @Prop({ type: String, required: true })
  action!: string;

  @Prop({ type: String, required: true })
  actor!: string;

  @Prop({ type: String })
  errorHandling?: string;
}

@Schema()
export class WorkflowDetailSchema {
  @Prop({ type: String, required: true })
  workflowName!: string;

  @Prop({ type: [WorkflowStepSchema], required: true })
  steps!: WorkflowStepSchema[];
}

@Schema()
export class DecisionRuleSchema {
  @Prop({ type: [Object], required: true }) // Can be string, number, boolean
  inputs!: (string | number | boolean)[];

  @Prop({ type: [Object], required: true }) // Can be string, number, boolean, null
  outputs!: (string | number | boolean | null)[];

  @Prop({ type: String, required: true })
  action!: string;
}

@Schema()
export class DecisionTableSchema {
  @Prop({ type: String, required: true })
  tableName!: string;

  @Prop({ type: [String], required: true })
  inputs!: string[];

  @Prop({ type: [String], required: true })
  outputs!: string[];

  @Prop({ type: [DecisionRuleSchema], required: true })
  rules!: DecisionRuleSchema[];
}

@Schema()
export class WorkflowOrchestrationSchema {
  @Prop({ type: [WorkflowDefinitionSchema], required: true })
  workflowDefinitions!: WorkflowDefinitionSchema[];

  @Prop({ type: [WorkflowDetailSchema], required: true })
  workflowDetails!: WorkflowDetailSchema[];

  @Prop({ type: [DecisionTableSchema], required: true })
  decisionTables!: DecisionTableSchema[];
}

// Events and Notifications schemas
@Schema()
export class EntityLifecycleEventSchema {
  @Prop({ type: String, required: true, match: /^[a-z]+\.[a-z]+(\.[a-z]+)?$/ })
  eventName!: string;

  @Prop({ type: String, required: true })
  primaryResource!: string;

  @Prop({ type: String, required: true })
  triggerCondition!: string;

  @Prop({ type: String, required: true })
  eventPayload!: string;

  @Prop({
    type: String,
    enum: ['Create', 'Update', 'Delete', 'N/A'],
    required: true,
  })
  interaction!: string;

  @Prop({ type: String })
  fhirPathExpression?: string;
}

@Schema()
export class EventsNotificationsSchema {
  @Prop({ type: [EntityLifecycleEventSchema], required: true })
  entityLifecycleEvents!: EntityLifecycleEventSchema[];
}

// UI Technical Requirements schemas
@Schema()
export class ScreenSpecSchema {
  @Prop({ type: String, required: true })
  name!: string;

  @Prop({ type: String, required: true })
  purpose!: string;

  @Prop({ type: String, required: true })
  screenComponents!: string;

  @Prop({ type: String, required: true })
  performanceTarget!: string;
}

@Schema()
export class ComponentSpecSchema {
  @Prop({ type: String, required: true })
  name!: string;

  @Prop({ type: String, required: true })
  purpose!: string;

  @Prop({ type: String, required: true })
  screen!: string;

  @Prop({ type: String, required: true })
  dataElements!: string;

  @Prop({ type: String, required: true })
  userActions!: string;

  @Prop({ type: String })
  note?: string;
}

@Schema()
export class NotificationSpecSchema {
  @Prop({ type: String, required: true })
  name!: string;

  @Prop({ type: String, required: true })
  purpose!: string;

  @Prop({
    type: String,
    enum: ['SMS', 'Email', 'Fax', 'In-App', 'External Vendor'],
    required: true,
  })
  channel!: string;

  @Prop({ type: String, required: true })
  dataElements!: string;
}

@Schema()
export class GeneratedDocumentSpecSchema {
  @Prop({ type: String, required: true })
  name!: string;

  @Prop({ type: String, required: true })
  purpose!: string;

  @Prop({
    type: String,
    enum: ['CSV', 'Word', 'PDF', 'Image', 'Other'],
    required: true,
  })
  type!: string;

  @Prop({ type: String, required: true })
  dataElements!: string;
}

@Schema()
export class UITechnicalRequirementsSchema {
  @Prop({ type: [ScreenSpecSchema], required: true })
  screenSpecs!: ScreenSpecSchema[];

  @Prop({ type: [ComponentSpecSchema], required: true })
  componentSpecs!: ComponentSpecSchema[];

  @Prop({ type: [NotificationSpecSchema], required: true })
  notificationSpecs!: NotificationSpecSchema[];

  @Prop({ type: Object }) // Can be array or string
  generatedDocumentSpecs?: GeneratedDocumentSpecSchema[] | string;
}

// Performance and Scale schemas
@Schema()
export class PerformanceTargetSchema {
  @Prop({ type: String, required: true })
  userAction!: string;

  @Prop({ type: String, required: true })
  p50Target!: string;

  @Prop({ type: String, required: true })
  p99Target!: string;

  @Prop({ type: String })
  notes?: string;
}

@Schema()
export class LoadProjectionSchema {
  @Prop({ type: String, required: true })
  metric!: string;

  @Prop({ type: String, required: true })
  projectedVolume!: string;

  @Prop({ type: String })
  peak?: string;

  @Prop({ type: String })
  notes?: string;
}

@Schema()
export class DataRetentionSchema {
  @Prop({ type: String, required: true })
  dataType!: string;

  @Prop({ type: String, required: true })
  retentionPeriod!: string;

  @Prop({ type: String, required: true })
  archivalStrategy!: string;

  @Prop({ type: String })
  notes?: string;
}

@Schema()
export class GrowthProjectionSchema {
  @Prop({ type: String, required: true })
  data!: string;

  @Prop({ type: String, required: true })
  storageGrowthRate!: string;

  @Prop({ type: String, required: true })
  hotStorageRequirement!: string;

  @Prop({ type: String, required: true })
  annualColdStorageRequirement!: string;

  @Prop({ type: String })
  notes?: string;
}

@Schema()
export class PerformanceScaleSchema {
  @Prop({ type: [PerformanceTargetSchema], required: true })
  performanceTargets!: PerformanceTargetSchema[];

  @Prop({ type: [LoadProjectionSchema], required: true })
  loadProjections!: LoadProjectionSchema[];

  @Prop({ type: [DataRetentionSchema], required: true })
  dataRetention!: DataRetentionSchema[];

  @Prop({ type: [GrowthProjectionSchema], required: true })
  growthProjections!: GrowthProjectionSchema[];
}

// Testing and Quality schemas
@Schema()
export class TestScenarioSchema {
  @Prop({ type: String, required: true })
  name!: string;

  @Prop({ type: String, enum: ['Happy Path', 'Failure'], required: true })
  type!: string;

  @Prop({ type: [String], required: true })
  given!: string[];

  @Prop({ type: [String], required: true })
  when!: string[];

  @Prop({ type: [String], required: true })
  then!: string[];
}

@Schema()
export class TestFeatureSchema {
  @Prop({ type: String, required: true })
  feature!: string;

  @Prop({ type: [TestScenarioSchema], required: true })
  scenarios!: TestScenarioSchema[];
}

@Schema()
export class ProductionSmokeTestSchema {
  @Prop({ type: String, required: true })
  workflow!: string;

  @Prop({ type: String, required: true })
  reason!: string;

  @Prop({ type: String, required: true })
  keyChecks!: string;
}

@Schema()
export class MonitoringAlertingSchema {
  @Prop({ type: String, required: true })
  metric!: string;

  @Prop({ type: String, required: true })
  alertThreshold!: string;

  @Prop({ type: String, required: true })
  action!: string;
}

@Schema()
export class TestingQualitySchema {
  @Prop({ type: [TestFeatureSchema], required: true })
  testScenarios!: TestFeatureSchema[];

  @Prop({ type: [ProductionSmokeTestSchema], required: true })
  productionSmokeTests!: ProductionSmokeTestSchema[];

  @Prop({ type: [MonitoringAlertingSchema], required: true })
  monitoringAlerting!: MonitoringAlertingSchema[];
}

// Risks and Mitigations schemas
@Schema()
export class TechnicalRiskSchema {
  @Prop({ type: String, required: true })
  risk!: string;

  @Prop({
    type: String,
    enum: ['Product', 'Technology', 'Other'],
    required: true,
  })
  identifiedBy!: string;

  @Prop({
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    required: true,
  })
  impact!: string;

  @Prop({ type: String, enum: ['Low', 'Medium', 'High'], required: true })
  probability!: string;

  @Prop({ type: String, required: true })
  mitigationStrategy!: string;
}

@Schema()
export class RisksMitigationsSchema {
  @Prop({ type: [TechnicalRiskSchema], required: true })
  technicalRisks!: TechnicalRiskSchema[];
}

// Open Questions schemas
@Schema()
export class ArchitectureQuestionSchema {
  @Prop({ type: String, required: true })
  question!: string;

  @Prop({ type: String, required: true })
  impactOnArchitecture!: string;

  @Prop({ type: String, enum: ['Small', 'Medium', 'Large'], required: true })
  sizingImpact!: string;

  @Prop({ type: String, required: true })
  needByWhen!: string;

  @Prop({ type: String })
  answer?: string;

  @Prop({ type: String })
  answeredBy?: string;

  @Prop({ type: String })
  answeredOn?: string; // date format
}

@Schema()
export class OpenQuestionsSchema {
  @Prop({ type: [ArchitectureQuestionSchema], required: true })
  architectureQuestions!: ArchitectureQuestionSchema[];
}

// Comprehensive Technical Requirements Schema - No Legacy Fields
@Schema({ timestamps: true })
export class TechnicalRequirement {
  // All comprehensive schema fields are required
  @Prop({ type: MetadataSchema, required: true })
  metadata!: MetadataSchema;

  @Prop({ type: [String], required: true })
  assumptions!: string[];

  @Prop({ type: ProblemSolutionContextSchema, required: true })
  problemSolutionContext!: ProblemSolutionContextSchema;

  @Prop({ type: SecurityAuthenticationSchema, required: true })
  securityAuthentication!: SecurityAuthenticationSchema;

  @Prop({ type: ServiceDependenciesSchema, required: true })
  serviceDependencies!: ServiceDependenciesSchema;

  @Prop({ type: HealthcareStandardsSchema, required: true })
  healthcareStandards!: HealthcareStandardsSchema;

  @Prop({ type: WorkflowOrchestrationSchema, required: true })
  workflowOrchestration!: WorkflowOrchestrationSchema;

  @Prop({ type: EventsNotificationsSchema, required: true })
  eventsNotifications!: EventsNotificationsSchema;

  @Prop({ type: UITechnicalRequirementsSchema, required: true })
  uiTechnicalRequirements!: UITechnicalRequirementsSchema;

  @Prop({ type: PerformanceScaleSchema, required: true })
  performanceScale!: PerformanceScaleSchema;

  @Prop({ type: TestingQualitySchema, required: true })
  testingQuality!: TestingQualitySchema;

  @Prop({ type: RisksMitigationsSchema, required: true })
  risksMitigations!: RisksMitigationsSchema;

  @Prop({ type: OpenQuestionsSchema, required: true })
  openQuestions!: OpenQuestionsSchema;
}

export const TechnicalRequirementSchema =
  SchemaFactory.createForClass(TechnicalRequirement);
