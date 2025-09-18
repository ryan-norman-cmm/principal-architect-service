import { Type } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsIn,
  MaxLength,
  IsArray,
  ValidateNested,
  IsDate,
  IsBoolean,
  IsNumber,
  Min,
} from 'class-validator';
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
} from '../schemas/technical-requirement.schema';

// Nested DTOs for comprehensive data
export class CreateMetadataDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  feature?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  purpose?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  targetRelease?: string;

  @IsOptional()
  @IsString()
  @IsIn(Object.values(RequirementStatus))
  requirementStatus?: RequirementStatus;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  approved?: Date;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  technicalLead?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  productManager?: string;
}

export class CreateProblemContextDto {
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  businessProblem?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  technicalApproach?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  keyChallenges?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  solutionArchitecture?: string;
}

export class CreateAssumptionDto {
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;

  @IsOptional()
  @IsString()
  @IsIn(Object.values(AssumptionCategory))
  category?: AssumptionCategory;

  @IsOptional()
  @IsString()
  @IsIn(Object.values(RiskLevel))
  riskLevel?: RiskLevel;
}

export class CreateOAuth2ScopeDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  scope?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  purpose?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  userRoles?: string[];
}

export class CreateRoleBasedAccessDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  userRole?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  controlName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  dataResource?: string;

  @IsOptional()
  @IsString()
  @IsIn(Object.values(AccessLevel))
  accessLevel?: AccessLevel;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  contextRestrictions?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  requiredScope?: string;
}

export class CreateSecurityDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOAuth2ScopeDto)
  oauth2Scopes?: CreateOAuth2ScopeDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateRoleBasedAccessDto)
  roleBasedAccess?: CreateRoleBasedAccessDto[];
}

export class CreateInternalServiceDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  service?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  endpoint?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  purpose?: string;

  @IsOptional()
  @IsString()
  @IsIn(Object.values(HttpMethod))
  method?: HttpMethod;

  @IsOptional()
  @IsBoolean()
  required?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(100)
  timeout?: number;
}

export class CreateExternalEndpointDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  system?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  endpoint?: string;

  @IsOptional()
  @IsString()
  @IsIn(Object.values(IntegrationType))
  type?: IntegrationType;

  @IsOptional()
  @IsString()
  @IsIn(Object.values(ApiType))
  apiType?: ApiType;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  authentication?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  purpose?: string;
}

export class CreateExternalIntegrationsDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateExternalEndpointDto)
  outgoingEndpoints?: CreateExternalEndpointDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateExternalEndpointDto)
  incomingEndpoints?: CreateExternalEndpointDto[];
}

export class CreateServiceDependenciesDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateInternalServiceDto)
  internalServices?: CreateInternalServiceDto[];

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateExternalIntegrationsDto)
  externalIntegrations?: CreateExternalIntegrationsDto;
}

export class CreateGraphQLQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  queryName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  purpose?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  dataResources?: string[];

  @IsOptional()
  @IsString()
  @IsIn(Object.values(FhirOperationType))
  operationType?: FhirOperationType;
}

export class CreateGraphQLMutationDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  mutationName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  purpose?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  operation?: string;

  @IsOptional()
  @IsString()
  @IsIn(Object.values(FhirOperationType))
  operationType?: FhirOperationType;
}

export class CreateGraphQLRequirementsDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateGraphQLQueryDto)
  queries?: CreateGraphQLQueryDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateGraphQLMutationDto)
  mutations?: CreateGraphQLMutationDto[];
}

export class CreateFhirMappingDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  useCase?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  fhirResource?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  profile?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  customization?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  requiredElements?: string[];
}

export class CreateWorkflowActivityDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  action?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  actor?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  errorHandling?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  timeout?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  retries?: number;
}

export class CreateDecisionRuleDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  condition?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  result?: string;
}

export class CreateWorkflowDecisionDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  inputs?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  outputs?: string[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateDecisionRuleDto)
  rules?: CreateDecisionRuleDto[];
}

export class CreateWorkflowErrorHandlingDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  errorType?: string;

  @IsOptional()
  @IsString()
  @IsIn(Object.values(ErrorStrategy))
  strategy?: ErrorStrategy;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  fallback?: string;
}

export class CreateWorkflowDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  workflowName?: string;

  @IsOptional()
  @IsString()
  @IsIn(Object.values(WorkflowType))
  workflowType?: WorkflowType;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateWorkflowActivityDto)
  activities?: CreateWorkflowActivityDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateWorkflowDecisionDto)
  decisions?: CreateWorkflowDecisionDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateWorkflowErrorHandlingDto)
  errorHandling?: CreateWorkflowErrorHandlingDto[];
}

export class CreateEventDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  eventName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  primaryResource?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  triggerCondition?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  eventPayload?: string;

  @IsOptional()
  @IsString()
  @IsIn(Object.values(EventInteraction))
  interaction?: EventInteraction;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  fhirPathExpression?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  retentionPeriod?: string;

  @IsOptional()
  @IsString()
  @IsIn(Object.values(EventReliability))
  reliability?: EventReliability;
}

export class CreateUIScreenDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  purpose?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  components?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(200)
  performanceTarget?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  accessControl?: string;

  @IsOptional()
  @IsBoolean()
  mobileSupport?: boolean;
}

export class CreateUIComponentDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  purpose?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  screens?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  dataElements?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  userActions?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  note?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  accessibility?: string;
}

export class CreateUIRequirementsDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateUIScreenDto)
  screens?: CreateUIScreenDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateUIComponentDto)
  components?: CreateUIComponentDto[];
}

export class CreatePerformanceTargetDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  userAction?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  p50Target?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  p99Target?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  sla?: string;
}

export class CreateLoadProjectionDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  metric?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  projectedVolume?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  peak?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}

export class CreateDataRetentionDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  dataType?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  retentionPeriod?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  archivalStrategy?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  compliance?: string;
}

export class CreateGrowthProjectionDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  data?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  storageGrowthRate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  hotStorageRequirement?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  annualColdStorageRequirement?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}

export class CreatePerformanceDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreatePerformanceTargetDto)
  performanceTargets?: CreatePerformanceTargetDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateLoadProjectionDto)
  loadProjections?: CreateLoadProjectionDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateDataRetentionDto)
  dataRetention?: CreateDataRetentionDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateGrowthProjectionDto)
  growthProjections?: CreateGrowthProjectionDto[];
}

export class CreateTestScenarioDto {
  @IsOptional()
  @IsString()
  @IsIn(Object.values(TestType))
  type?: TestType;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  steps?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(500)
  expectedOutcome?: string;

  @IsOptional()
  @IsString()
  @IsIn(Object.values(TestPriority))
  priority?: TestPriority;
}

export class CreateTestFeatureDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  feature?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateTestScenarioDto)
  scenarios?: CreateTestScenarioDto[];
}

export class CreateSmokeTestDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  workflow?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  keyChecks?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(100)
  frequency?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  environment?: string;
}

export class CreateMonitoringDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  metric?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  alertThreshold?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  action?: string;

  @IsOptional()
  @IsString()
  @IsIn(Object.values(TestPriority))
  severity?: TestPriority;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  escalation?: string;
}

export class CreateTestingDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateTestFeatureDto)
  testScenarios?: CreateTestFeatureDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateSmokeTestDto)
  smokeTests?: CreateSmokeTestDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateMonitoringDto)
  monitoring?: CreateMonitoringDto[];
}

export class CreateRiskDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  risk?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  identifiedBy?: string;

  @IsOptional()
  @IsString()
  @IsIn(Object.values(Impact))
  impact?: Impact;

  @IsOptional()
  @IsString()
  @IsIn(Object.values(Probability))
  probability?: Probability;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  mitigationStrategy?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  owner?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  dueDate?: Date;

  @IsOptional()
  @IsString()
  @IsIn(Object.values(RiskStatus))
  riskStatus?: RiskStatus;
}

export class CreateOpenQuestionDto {
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  question?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  impactOnArchitecture?: string;

  @IsOptional()
  @IsString()
  @IsIn(Object.values(SizingImpact))
  sizingImpact?: SizingImpact;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  needByWhen?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  answer?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  answeredBy?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  answeredOn?: Date;

  @IsOptional()
  @IsString()
  @IsIn(Object.values(TestPriority))
  questionPriority?: TestPriority;
}

// Main DTO - now supports both simple and comprehensive technical requirements
export class CreateTechnicalRequirementDto {
  // Original required fields for backward compatibility
  @IsString()
  @IsNotEmpty()
  @MaxLength(200, { message: 'Title must not exceed 200 characters' })
  title!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(1000, { message: 'Description must not exceed 1000 characters' })
  description!: string;

  @IsOptional()
  @IsString()
  @IsIn(Object.values(Priority), {
    message: 'Priority must be one of: low, medium, high, critical',
  })
  priority?: Priority;

  @IsOptional()
  @IsString()
  @IsIn(Object.values(Status), {
    message: 'Status must be one of: draft, active, completed, deprecated',
  })
  status?: Status;

  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'Project ID must not exceed 100 characters' })
  projectId?: string;

  // Comprehensive fields - core fields are required
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => CreateMetadataDto)
  metadata!: CreateMetadataDto;

  @IsNotEmpty()
  @ValidateNested()
  @Type(() => CreateProblemContextDto)
  problemContext!: CreateProblemContextDto;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateAssumptionDto)
  assumptions?: CreateAssumptionDto[];

  @IsNotEmpty()
  @ValidateNested()
  @Type(() => CreateSecurityDto)
  security!: CreateSecurityDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateServiceDependenciesDto)
  serviceDependencies?: CreateServiceDependenciesDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateGraphQLRequirementsDto)
  graphqlRequirements?: CreateGraphQLRequirementsDto;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateFhirMappingDto)
  fhirMapping?: CreateFhirMappingDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateWorkflowDto)
  workflows?: CreateWorkflowDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateEventDto)
  events?: CreateEventDto[];

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateUIRequirementsDto)
  uiRequirements?: CreateUIRequirementsDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreatePerformanceDto)
  performance?: CreatePerformanceDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateTestingDto)
  testing?: CreateTestingDto;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateRiskDto)
  risks?: CreateRiskDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOpenQuestionDto)
  openQuestions?: CreateOpenQuestionDto[];
}
