// Import DTOs from shared library
export {
  CreateTechnicalRequirementDto,
  MetadataDto as CreateMetadataDto,
  ProblemContextDto as CreateProblemContextDto,
  AssumptionDto as CreateAssumptionDto,
  OAuth2ScopeDto as CreateOAuth2ScopeDto,
  RoleBasedAccessDto as CreateRoleBasedAccessDto,
  SecurityDto as CreateSecurityDto,
  InternalServiceDto as CreateInternalServiceDto,
  ExternalEndpointDto as CreateExternalEndpointDto,
  ExternalIntegrationsDto as CreateExternalIntegrationsDto,
  ServiceDependenciesDto as CreateServiceDependenciesDto,
} from '@principal-architect-service/technical-requirements-models';

// Legacy exports for backward compatibility - DTOs that weren't migrated to shared library
// These remain as flexible 'unknown' types in the shared library
export class CreateGraphQLQueryDto {
  queryName?: string;
  purpose?: string;
  dataResources?: string[];
  operationType?: string;
}

export class CreateGraphQLMutationDto {
  mutationName?: string;
  purpose?: string;
  operation?: string;
  operationType?: string;
}

export class CreateGraphQLRequirementsDto {
  queries?: CreateGraphQLQueryDto[];
  mutations?: CreateGraphQLMutationDto[];
}

export class CreateFhirMappingDto {
  useCase?: string;
  fhirResource?: string;
  profile?: string;
  customization?: string;
  requiredElements?: string[];
}

export class CreateWorkflowActivityDto {
  action?: string;
  actor?: string;
  errorHandling?: string;
  timeout?: number;
  retries?: number;
}

export class CreateDecisionRuleDto {
  condition?: string;
  result?: string;
}

export class CreateWorkflowDecisionDto {
  name?: string;
  inputs?: string[];
  outputs?: string[];
  rules?: CreateDecisionRuleDto[];
}

export class CreateWorkflowErrorHandlingDto {
  errorType?: string;
  strategy?: string;
  fallback?: string;
}

export class CreateWorkflowDto {
  workflowName?: string;
  workflowType?: string;
  activities?: CreateWorkflowActivityDto[];
  decisions?: CreateWorkflowDecisionDto[];
  errorHandling?: CreateWorkflowErrorHandlingDto[];
}

export class CreateEventDto {
  eventName?: string;
  primaryResource?: string;
  triggerCondition?: string;
  eventPayload?: string;
  interaction?: string;
  fhirPathExpression?: string;
  retentionPeriod?: string;
  reliability?: string;
}

export class CreateUIScreenDto {
  name?: string;
  purpose?: string;
  components?: string[];
  performanceTarget?: string;
  accessControl?: string;
  mobileSupport?: boolean;
}

export class CreateUIComponentDto {
  name?: string;
  purpose?: string;
  screens?: string[];
  dataElements?: string[];
  userActions?: string[];
  note?: string;
  accessibility?: string;
}

export class CreateUIRequirementsDto {
  screens?: CreateUIScreenDto[];
  components?: CreateUIComponentDto[];
}

export class CreatePerformanceTargetDto {
  userAction?: string;
  p50Target?: string;
  p99Target?: string;
  notes?: string;
  sla?: string;
}

export class CreateLoadProjectionDto {
  metric?: string;
  projectedVolume?: string;
  peak?: string;
  notes?: string;
}

export class CreateDataRetentionDto {
  dataType?: string;
  retentionPeriod?: string;
  archivalStrategy?: string;
  notes?: string;
  compliance?: string;
}

export class CreateGrowthProjectionDto {
  data?: string;
  storageGrowthRate?: string;
  hotStorageRequirement?: string;
  annualColdStorageRequirement?: string;
  notes?: string;
}

export class CreatePerformanceDto {
  performanceTargets?: CreatePerformanceTargetDto[];
  loadProjections?: CreateLoadProjectionDto[];
  dataRetention?: CreateDataRetentionDto[];
  growthProjections?: CreateGrowthProjectionDto[];
}

export class CreateTestScenarioDto {
  type?: string;
  description?: string;
  steps?: string[];
  expectedOutcome?: string;
  priority?: string;
}

export class CreateTestFeatureDto {
  feature?: string;
  scenarios?: CreateTestScenarioDto[];
}

export class CreateSmokeTestDto {
  workflow?: string;
  reason?: string;
  keyChecks?: string[];
  frequency?: string;
  environment?: string;
}

export class CreateMonitoringDto {
  metric?: string;
  alertThreshold?: string;
  action?: string;
  severity?: string;
  escalation?: string;
}

export class CreateTestingDto {
  testScenarios?: CreateTestFeatureDto[];
  smokeTests?: CreateSmokeTestDto[];
  monitoring?: CreateMonitoringDto[];
}

export class CreateRiskDto {
  risk?: string;
  identifiedBy?: string;
  impact?: string;
  probability?: string;
  mitigationStrategy?: string;
  owner?: string;
  dueDate?: Date;
  riskStatus?: string;
}

export class CreateOpenQuestionDto {
  question?: string;
  impactOnArchitecture?: string;
  sizingImpact?: string;
  needByWhen?: string;
  answer?: string;
  answeredBy?: string;
  answeredOn?: Date;
  questionPriority?: string;
}
