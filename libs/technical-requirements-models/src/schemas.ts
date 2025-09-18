// Zod schemas for technical requirements - used for validation

import { z } from 'zod';
import { Priority, Status } from './enums';

// Helper function to create enum schema from TypeScript enum
const createEnumSchema = <T extends Record<string, string>>(enumObject: T) =>
  z.enum(Object.values(enumObject) as [string, ...string[]]);

// Nested schemas - Updated for comprehensive schema requirements
export const MetadataSchema = z.object({
  feature: z.string(),
  purpose: z.string(),
  targetRelease: z.string(),
  businessRulesDocument: z.string().nullable().optional(),
  productRequirements: z.string().nullable().optional(),
  status: z.enum(['Draft', 'Review', 'Approved', 'Final']),
  created: z.string().nullable(), // date format
  approved: z.string().nullable().optional(), // date format
  technicalLead: z.string(),
  productManager: z.string(),
});

export const ProblemSolutionContextSchema = z.object({
  businessProblem: z.string(),
  highLevelTechnicalApproach: z.string(),
  keyTechnicalChallenges: z.string(),
  solutionArchitecture: z.string(),
});

export const AssumptionSchema = z.object({
  description: z.string().optional(),
  category: z.string().optional(),
  riskLevel: z.string().optional(),
});

export const OAuth2ScopeSchema = z.object({
  scope: z
    .string()
    .regex(/^(patient|user|system)\/[A-Za-z]+\.(read|write|rs|cruds|\*)$/),
  purpose: z.string(),
  userRoles: z.array(z.string()),
});

export const RoleBasedAccessSchema = z.object({
  userRole: z.string(),
  controlName: z.string(),
  dataResource: z.string(),
  accessLevel: z.enum(['Read', 'Write', 'Full']),
  contextRestrictions: z.string(),
  requiredScope: z.string(),
});

export const SecurityAuthenticationSchema = z.object({
  oauth2Scopes: z.array(OAuth2ScopeSchema),
  roleBasedAccessControls: z.array(RoleBasedAccessSchema),
});

// Service Dependencies schemas
export const InternalServiceSchema = z.object({
  service: z.string(),
  fhirEndpoint: z.string().regex(/^(GET|POST|PUT|DELETE) \/fhir\//),
  purpose: z.string(),
});

export const ExternalEndpointSchema = z.object({
  system: z.string(),
  endpoint: z.string(),
  type: z.enum(['External', 'Acquisition', 'Legacy']),
  apiType: z.enum(['REST', 'Kafka', 'GraphQL', 'SOAP', 'Webhook', 'WebSocket']),
  authentication: z.string(),
  purpose: z.string(),
});

export const ExternalIntegrationsSchema = z.object({
  outgoingEndpoints: z.array(ExternalEndpointSchema),
  incomingEndpoints: z.array(ExternalEndpointSchema),
});

export const ServiceDependenciesSchema = z.object({
  internalServices: z.array(InternalServiceSchema),
  externalIntegrations: ExternalIntegrationsSchema,
  graphqlRequirements: z.lazy(() => GraphQLRequirementsSchema),
});

// GraphQL schemas
export const GraphQLQuerySchema = z.object({
  queryName: z.string(),
  purpose: z.string(),
  dataResources: z.string(),
  operationType: z.enum(['FHIR Read', 'FHIR Search', 'Non-FHIR']),
});

export const GraphQLMutationSchema = z.object({
  mutationName: z.string(),
  purpose: z.string(),
  operation: z.string(),
  operationType: z.enum([
    'FHIR Create',
    'FHIR Update',
    'FHIR Delete',
    'Non-FHIR',
  ]),
});

export const GraphQLRequirementsSchema = z.object({
  requiredQueries: z.array(GraphQLQuerySchema),
  requiredMutations: z.array(GraphQLMutationSchema),
});

// FHIR schemas
export const FhirResourceMappingSchema = z.object({
  useCase: z.string(),
  fhirResource: z.string(),
  profile: z.string(),
});

export const HealthcareStandardsSchema = z.object({
  fhirResourceMapping: z.array(FhirResourceMappingSchema),
});

// Workflow Orchestration schemas
export const WorkflowDefinitionSchema = z.object({
  workflowName: z.string(),
  workflowType: z.enum([
    'Saga/Compensation',
    'State Machine',
    'Sequential',
    'Service Task',
    'Event-Driven',
    'Human-Centric',
  ]),
  bpmElements: z.string(),
  dmnTables: z.string(),
  externalCalls: z.string(),
  humanTasks: z.string(),
  errorPaths: z.string(),
});

export const WorkflowStepSchema = z.object({
  action: z.string(),
  actor: z.string(),
  errorHandling: z.string().nullable().optional(),
});

export const WorkflowDetailSchema = z.object({
  workflowName: z.string(),
  steps: z.array(WorkflowStepSchema),
});

export const DecisionRuleSchema = z.object({
  inputs: z.array(z.union([z.string(), z.number(), z.boolean()])),
  outputs: z.array(z.union([z.string(), z.number(), z.boolean(), z.null()])),
  action: z.string(),
});

export const DecisionTableSchema = z.object({
  tableName: z.string(),
  inputs: z.array(z.string()),
  outputs: z.array(z.string()),
  rules: z.array(DecisionRuleSchema),
});

export const WorkflowOrchestrationSchema = z.object({
  workflowDefinitions: z.array(WorkflowDefinitionSchema),
  workflowDetails: z.array(WorkflowDetailSchema),
  decisionTables: z.array(DecisionTableSchema),
});

// Events and Notifications schemas
export const EntityLifecycleEventSchema = z.object({
  eventName: z.string().regex(/^[a-z]+\.[a-z]+(\.[a-z]+)?$/),
  primaryResource: z.string(),
  triggerCondition: z.string(),
  eventPayload: z.string(),
  interaction: z.enum(['Create', 'Update', 'Delete', 'N/A']),
  fhirPathExpression: z.string().nullable().optional(),
});

export const EventsNotificationsSchema = z.object({
  entityLifecycleEvents: z.array(EntityLifecycleEventSchema),
});

// UI Technical Requirements schemas
export const ScreenSpecSchema = z.object({
  name: z.string(),
  purpose: z.string(),
  screenComponents: z.string(),
  performanceTarget: z.string(),
});

export const ComponentSpecSchema = z.object({
  name: z.string(),
  purpose: z.string(),
  screen: z.string(),
  dataElements: z.string(),
  userActions: z.string(),
  note: z.string().nullable().optional(),
});

export const NotificationSpecSchema = z.object({
  name: z.string(),
  purpose: z.string(),
  channel: z.enum(['SMS', 'Email', 'Fax', 'In-App', 'External Vendor']),
  dataElements: z.string(),
});

export const GeneratedDocumentSpecSchema = z.object({
  name: z.string(),
  purpose: z.string(),
  type: z.enum(['CSV', 'Word', 'PDF', 'Image', 'Other']),
  dataElements: z.string(),
});

export const UITechnicalRequirementsSchema = z.object({
  screenSpecs: z.array(ScreenSpecSchema),
  componentSpecs: z.array(ComponentSpecSchema),
  notificationSpecs: z.array(NotificationSpecSchema),
  generatedDocumentSpecs: z
    .union([z.array(GeneratedDocumentSpecSchema), z.string()])
    .optional(),
});

// Performance and Scale schemas
export const PerformanceTargetSchema = z.object({
  userAction: z.string(),
  p50Target: z.string(),
  p99Target: z.string(),
  notes: z.string().nullable().optional(),
});

export const LoadProjectionSchema = z.object({
  metric: z.string(),
  projectedVolume: z.string(),
  peak: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
});

export const DataRetentionSchema = z.object({
  dataType: z.string(),
  retentionPeriod: z.string(),
  archivalStrategy: z.string(),
  notes: z.string().nullable().optional(),
});

export const GrowthProjectionSchema = z.object({
  data: z.string(),
  storageGrowthRate: z.string(),
  hotStorageRequirement: z.string(),
  annualColdStorageRequirement: z.string(),
  notes: z.string().nullable().optional(),
});

export const PerformanceScaleSchema = z.object({
  performanceTargets: z.array(PerformanceTargetSchema),
  loadProjections: z.array(LoadProjectionSchema),
  dataRetention: z.array(DataRetentionSchema),
  growthProjections: z.array(GrowthProjectionSchema),
});

// Testing and Quality schemas
export const TestScenarioSchema = z.object({
  name: z.string(),
  type: z.enum(['Happy Path', 'Failure']),
  given: z.array(z.string()),
  when: z.array(z.string()),
  then: z.array(z.string()),
});

export const TestFeatureSchema = z.object({
  feature: z.string(),
  scenarios: z.array(TestScenarioSchema),
});

export const ProductionSmokeTestSchema = z.object({
  workflow: z.string(),
  reason: z.string(),
  keyChecks: z.string(),
});

export const MonitoringAlertingSchema = z.object({
  metric: z.string(),
  alertThreshold: z.string(),
  action: z.string(),
});

export const TestingQualitySchema = z.object({
  testScenarios: z.array(TestFeatureSchema),
  productionSmokeTests: z.array(ProductionSmokeTestSchema),
  monitoringAlerting: z.array(MonitoringAlertingSchema),
});

// Risks and Mitigations schemas
export const TechnicalRiskSchema = z.object({
  risk: z.string(),
  identifiedBy: z.enum(['Product', 'Technology', 'Other']),
  impact: z.enum(['Low', 'Medium', 'High', 'Critical']),
  probability: z.enum(['Low', 'Medium', 'High']),
  mitigationStrategy: z.string(),
});

export const RisksMitigationsSchema = z.object({
  technicalRisks: z.array(TechnicalRiskSchema),
});

// Open Questions schemas
export const ArchitectureQuestionSchema = z.object({
  question: z.string(),
  impactOnArchitecture: z.string(),
  sizingImpact: z.enum(['Small', 'Medium', 'Large']),
  needByWhen: z.string(),
  answer: z.string().nullable().optional(),
  answeredBy: z.string().nullable().optional(),
  answeredOn: z.string().nullable().optional(), // date format
});

export const OpenQuestionsSchema = z.object({
  architectureQuestions: z.array(ArchitectureQuestionSchema),
});

// Main technical requirement schemas - Comprehensive Schema
export const CreateTechnicalRequirementSchema = z.object({
  // All fields required per comprehensive schema
  metadata: MetadataSchema,
  assumptions: z.array(z.string()),
  problemSolutionContext: ProblemSolutionContextSchema,
  securityAuthentication: SecurityAuthenticationSchema,
  serviceDependencies: ServiceDependenciesSchema,
  healthcareStandards: HealthcareStandardsSchema,
  workflowOrchestration: WorkflowOrchestrationSchema,
  eventsNotifications: EventsNotificationsSchema,
  uiTechnicalRequirements: UITechnicalRequirementsSchema,
  performanceScale: PerformanceScaleSchema,
  testingQuality: TestingQualitySchema,
  risksMitigations: RisksMitigationsSchema,
  openQuestions: OpenQuestionsSchema,
});

export const UpdateTechnicalRequirementSchema =
  CreateTechnicalRequirementSchema.partial();

export const TechnicalRequirementQuerySchema = z.object({
  id: z.string().optional(),
  feature: z.string().optional(),
  status: createEnumSchema(Status).optional(),
  priority: createEnumSchema(Priority).optional(),
});

// Export types inferred from schemas for runtime type safety
export type CreateTechnicalRequirementSchemaInput = z.infer<
  typeof CreateTechnicalRequirementSchema
>;
export type UpdateTechnicalRequirementSchemaInput = z.infer<
  typeof UpdateTechnicalRequirementSchema
>;
export type TechnicalRequirementQueryInput = z.infer<
  typeof TechnicalRequirementQuerySchema
>;

// Export all schema types for use in applications
export type MetadataInput = z.infer<typeof MetadataSchema>;
export type ProblemSolutionContextInput = z.infer<
  typeof ProblemSolutionContextSchema
>;
export type SecurityAuthenticationInput = z.infer<
  typeof SecurityAuthenticationSchema
>;
export type ServiceDependenciesInput = z.infer<
  typeof ServiceDependenciesSchema
>;
export type GraphQLRequirementsInput = z.infer<
  typeof GraphQLRequirementsSchema
>;
export type HealthcareStandardsInput = z.infer<
  typeof HealthcareStandardsSchema
>;
export type WorkflowOrchestrationInput = z.infer<
  typeof WorkflowOrchestrationSchema
>;
export type EventsNotificationsInput = z.infer<
  typeof EventsNotificationsSchema
>;
export type UITechnicalRequirementsInput = z.infer<
  typeof UITechnicalRequirementsSchema
>;
export type PerformanceScaleInput = z.infer<typeof PerformanceScaleSchema>;
export type TestingQualityInput = z.infer<typeof TestingQualitySchema>;
export type RisksMitigationsInput = z.infer<typeof RisksMitigationsSchema>;
export type OpenQuestionsInput = z.infer<typeof OpenQuestionsSchema>;
