// Zod schemas for technical requirements - used for validation

import { z } from 'zod';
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
} from './enums';

// Helper function to create enum schema from TypeScript enum
const createEnumSchema = <T extends Record<string, string>>(enumObject: T) =>
  z.enum(Object.values(enumObject) as [string, ...string[]]);

// Nested schemas
export const MetadataSchema = z.object({
  feature: z.string().optional(),
  purpose: z.string().optional(),
  targetRelease: z.string().optional(),
  requirementStatus: createEnumSchema(RequirementStatus).optional(),
  approved: z.union([z.date(), z.string()]).optional(),
  technicalLead: z.string().optional(),
  productManager: z.string().optional(),
});

export const ProblemContextSchema = z.object({
  businessProblem: z.string().optional(),
  technicalApproach: z.string().optional(),
  keyChallenges: z.string().optional(),
  solutionArchitecture: z.string().optional(),
});

export const AssumptionSchema = z.object({
  description: z.string().optional(),
  category: createEnumSchema(AssumptionCategory).optional(),
  riskLevel: createEnumSchema(RiskLevel).optional(),
});

export const OAuth2ScopeSchema = z.object({
  scope: z.string().optional(),
  purpose: z.string().optional(),
  userRoles: z.array(z.string()).optional(),
});

export const RoleBasedAccessSchema = z.object({
  userRole: z.string().optional(),
  controlName: z.string().optional(),
  dataResource: z.string().optional(),
  accessLevel: createEnumSchema(AccessLevel).optional(),
  contextRestrictions: z.string().optional(),
  requiredScope: z.string().optional(),
});

export const SecuritySchema = z.object({
  oauth2Scopes: z.array(OAuth2ScopeSchema).optional(),
  roleBasedAccess: z.array(RoleBasedAccessSchema).optional(),
});

// Service Dependencies schemas
export const InternalServiceSchema = z.object({
  service: z.string().optional(),
  endpoint: z.string().optional(),
  purpose: z.string().optional(),
  method: createEnumSchema(HttpMethod).optional(),
  required: z.boolean().optional(),
  timeout: z.number().min(100).optional(),
});

export const ExternalEndpointSchema = z.object({
  system: z.string().optional(),
  endpoint: z.string().optional(),
  type: createEnumSchema(IntegrationType).optional(),
  apiType: createEnumSchema(ApiType).optional(),
  authentication: z.string().optional(),
  purpose: z.string().optional(),
});

export const ExternalIntegrationsSchema = z.object({
  outgoingEndpoints: z.array(ExternalEndpointSchema).optional(),
  incomingEndpoints: z.array(ExternalEndpointSchema).optional(),
});

export const ServiceDependenciesSchema = z.object({
  internalServices: z.array(InternalServiceSchema).optional(),
  externalIntegrations: ExternalIntegrationsSchema.optional(),
});

// GraphQL schemas
export const GraphQLQuerySchema = z.object({
  queryName: z.string().optional(),
  purpose: z.string().optional(),
  dataResources: z.array(z.string()).optional(),
  operationType: createEnumSchema(FhirOperationType).optional(),
});

export const GraphQLMutationSchema = z.object({
  mutationName: z.string().optional(),
  purpose: z.string().optional(),
  operation: z.string().optional(),
  operationType: createEnumSchema(FhirOperationType).optional(),
});

export const GraphQLRequirementsSchema = z.object({
  queries: z.array(GraphQLQuerySchema).optional(),
  mutations: z.array(GraphQLMutationSchema).optional(),
});

// FHIR schemas
export const FhirMappingSchema = z.object({
  useCase: z.string().optional(),
  fhirResource: z.string().optional(),
  profile: z.string().optional(),
  customization: z.string().optional(),
  requiredElements: z.array(z.string()).optional(),
});

// Workflow schemas
export const WorkflowActivitySchema = z.object({
  action: z.string().optional(),
  actor: z.string().optional(),
  errorHandling: z.string().optional(),
  timeout: z.number().min(0).optional(),
  retries: z.number().min(0).optional(),
});

export const DecisionRuleSchema = z.object({
  condition: z.string().optional(),
  result: z.string().optional(),
});

export const WorkflowDecisionSchema = z.object({
  name: z.string().optional(),
  inputs: z.array(z.string()).optional(),
  outputs: z.array(z.string()).optional(),
  rules: z.array(DecisionRuleSchema).optional(),
});

export const WorkflowErrorHandlingSchema = z.object({
  errorType: z.string().optional(),
  strategy: createEnumSchema(ErrorStrategy).optional(),
  fallback: z.string().optional(),
});

export const WorkflowSchema = z.object({
  workflowName: z.string().optional(),
  workflowType: createEnumSchema(WorkflowType).optional(),
  activities: z.array(WorkflowActivitySchema).optional(),
  decisions: z.array(WorkflowDecisionSchema).optional(),
  errorHandling: z.array(WorkflowErrorHandlingSchema).optional(),
});

// Event schemas
export const EventSchema = z.object({
  eventName: z.string().optional(),
  primaryResource: z.string().optional(),
  triggerCondition: z.string().optional(),
  eventPayload: z.string().optional(),
  interaction: createEnumSchema(EventInteraction).optional(),
  fhirPathExpression: z.string().optional(),
  retentionPeriod: z.string().optional(),
  reliability: createEnumSchema(EventReliability).optional(),
});

// UI schemas
export const UIScreenSchema = z.object({
  name: z.string().optional(),
  purpose: z.string().optional(),
  components: z.array(z.string()).optional(),
  performanceTarget: z.string().optional(),
  accessControl: z.string().optional(),
  mobileSupport: z.boolean().optional(),
});

export const UIComponentSchema = z.object({
  name: z.string().optional(),
  purpose: z.string().optional(),
  screens: z.array(z.string()).optional(),
  dataElements: z.array(z.string()).optional(),
  userActions: z.array(z.string()).optional(),
  note: z.string().optional(),
  accessibility: z.string().optional(),
});

export const UIRequirementsSchema = z.object({
  screens: z.array(UIScreenSchema).optional(),
  components: z.array(UIComponentSchema).optional(),
});

// Performance schemas
export const PerformanceTargetSchema = z.object({
  userAction: z.string().optional(),
  p50Target: z.string().optional(),
  p99Target: z.string().optional(),
  notes: z.string().optional(),
  sla: z.string().optional(),
});

export const LoadProjectionSchema = z.object({
  metric: z.string().optional(),
  projectedVolume: z.string().optional(),
  peak: z.string().optional(),
  notes: z.string().optional(),
});

export const DataRetentionSchema = z.object({
  dataType: z.string().optional(),
  retentionPeriod: z.string().optional(),
  archivalStrategy: z.string().optional(),
  notes: z.string().optional(),
  compliance: z.string().optional(),
});

export const GrowthProjectionSchema = z.object({
  data: z.string().optional(),
  storageGrowthRate: z.string().optional(),
  hotStorageRequirement: z.string().optional(),
  annualColdStorageRequirement: z.string().optional(),
  notes: z.string().optional(),
});

export const PerformanceSchema = z.object({
  performanceTargets: z.array(PerformanceTargetSchema).optional(),
  loadProjections: z.array(LoadProjectionSchema).optional(),
  dataRetention: z.array(DataRetentionSchema).optional(),
  growthProjections: z.array(GrowthProjectionSchema).optional(),
});

// Testing schemas
export const TestScenarioSchema = z.object({
  type: createEnumSchema(TestType).optional(),
  description: z.string().optional(),
  steps: z.array(z.string()).optional(),
  expectedOutcome: z.string().optional(),
  priority: createEnumSchema(TestPriority).optional(),
});

export const TestFeatureSchema = z.object({
  feature: z.string().optional(),
  scenarios: z.array(TestScenarioSchema).optional(),
});

export const SmokeTestSchema = z.object({
  workflow: z.string().optional(),
  reason: z.string().optional(),
  keyChecks: z.array(z.string()).optional(),
  frequency: z.string().optional(),
  environment: z.string().optional(),
});

export const MonitoringSchema = z.object({
  metric: z.string().optional(),
  alertThreshold: z.string().optional(),
  action: z.string().optional(),
  severity: createEnumSchema(TestPriority).optional(),
  escalation: z.string().optional(),
});

export const TestingSchema = z.object({
  testScenarios: z.array(TestFeatureSchema).optional(),
  smokeTests: z.array(SmokeTestSchema).optional(),
  monitoring: z.array(MonitoringSchema).optional(),
});

// Risk schemas
export const RiskSchema = z.object({
  risk: z.string().optional(),
  identifiedBy: z.string().optional(),
  impact: createEnumSchema(Impact).optional(),
  probability: createEnumSchema(Probability).optional(),
  mitigationStrategy: z.string().optional(),
  owner: z.string().optional(),
  dueDate: z.date().optional(),
  riskStatus: createEnumSchema(RiskStatus).optional(),
});

// Open Questions schema
export const OpenQuestionSchema = z.object({
  question: z.string().optional(),
  impactOnArchitecture: z.string().optional(),
  sizingImpact: createEnumSchema(SizingImpact).optional(),
  needByWhen: z.string().optional(),
  answer: z.string().optional(),
  answeredBy: z.string().optional(),
  answeredOn: z.date().optional(),
  questionPriority: createEnumSchema(TestPriority).optional(),
});

// Main technical requirement schemas
export const CreateTechnicalRequirementSchema = z.object({
  // Core required fields
  title: z.string().min(1).max(200),
  description: z.string().min(1).max(1000),
  priority: createEnumSchema(Priority).optional(),
  status: createEnumSchema(Status).optional(),
  projectId: z.string().max(100).optional(),
  metadata: MetadataSchema,

  // Problem context (support both naming conventions)
  problemContext: ProblemContextSchema.optional(),
  problemSolutionContext: ProblemContextSchema.optional(),

  // Assumptions (support both simple and structured)
  assumptionsSimple: z.array(z.string()).optional(),
  assumptions: z.array(AssumptionSchema).optional(),

  // Security (support both naming conventions)
  security: SecuritySchema.optional(),
  securityAuthentication: SecuritySchema.optional(),

  // Service dependencies and integrations
  serviceDependencies: ServiceDependenciesSchema.optional(),
  graphqlRequirements: GraphQLRequirementsSchema.optional(),

  // Healthcare standards (flexible object for complex data)
  healthcareStandards: z.any().optional(),

  // Workflow orchestration
  workflowOrchestration: z.any().optional(),

  // Events and notifications
  eventsNotifications: z.any().optional(),

  // UI technical requirements
  uiTechnicalRequirements: z.any().optional(),

  // Performance and scale
  performanceScale: z.any().optional(),

  // Testing quality
  testingQuality: z.any().optional(),

  // Risks and mitigations
  risksMitigations: z.any().optional(),

  // Open questions (support both formats)
  openQuestions: z.array(OpenQuestionSchema).optional(),
  openQuestionsStructured: z.any().optional(),

  // Legacy structured fields for backward compatibility
  fhirMapping: z.array(FhirMappingSchema).optional(),
  workflows: z.array(WorkflowSchema).optional(),
  events: z.array(EventSchema).optional(),
  uiRequirements: UIRequirementsSchema.optional(),
  performance: PerformanceSchema.optional(),
  testing: TestingSchema.optional(),
  risks: z.array(RiskSchema).optional(),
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
export type ProblemContextInput = z.infer<typeof ProblemContextSchema>;
export type AssumptionInput = z.infer<typeof AssumptionSchema>;
export type SecurityInput = z.infer<typeof SecuritySchema>;
export type ServiceDependenciesInput = z.infer<
  typeof ServiceDependenciesSchema
>;
export type GraphQLRequirementsInput = z.infer<
  typeof GraphQLRequirementsSchema
>;
export type WorkflowInput = z.infer<typeof WorkflowSchema>;
export type EventInput = z.infer<typeof EventSchema>;
export type UIRequirementsInput = z.infer<typeof UIRequirementsSchema>;
export type PerformanceInput = z.infer<typeof PerformanceSchema>;
export type TestingInput = z.infer<typeof TestingSchema>;
export type RiskInput = z.infer<typeof RiskSchema>;
export type OpenQuestionInput = z.infer<typeof OpenQuestionSchema>;
