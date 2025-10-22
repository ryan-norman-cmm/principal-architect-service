import {
  IsString,
  IsEnum,
  IsOptional,
  IsArray,
  MinLength,
  MaxLength,
  ValidateNested,
  IsNotEmpty,
  Matches,
} from 'class-validator';
import { Type } from 'class-transformer';

// Workflow Orchestration DTOs
export class WorkflowDefinitionDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(200)
  workflowName!: string;

  @IsEnum([
    'Saga/Compensation',
    'State Machine',
    'Sequential',
    'Service Task',
    'Event-Driven',
    'Human-Centric',
  ])
  workflowType!:
    | 'Saga/Compensation'
    | 'State Machine'
    | 'Sequential'
    | 'Service Task'
    | 'Event-Driven'
    | 'Human-Centric';

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(300)
  bpmElements!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(200)
  dmnTables!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(300)
  externalCalls!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(300)
  humanTasks!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(300)
  errorPaths!: string;
}

export class WorkflowStepDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(300)
  action!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  actor!: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  errorHandling?: string;
}

export class WorkflowDetailDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(200)
  workflowName!: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WorkflowStepDto)
  steps!: WorkflowStepDto[];
}

export class DecisionRuleDto {
  @IsArray()
  inputs!: (string | number | boolean)[];

  @IsArray()
  outputs!: (string | number | boolean | null)[];

  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(200)
  action!: string;
}

export class DecisionTableDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(100)
  tableName!: string;

  @IsArray()
  @IsString({ each: true })
  @MinLength(2, { each: true })
  @MaxLength(100, { each: true })
  inputs!: string[];

  @IsArray()
  @IsString({ each: true })
  @MinLength(2, { each: true })
  @MaxLength(100, { each: true })
  outputs!: string[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DecisionRuleDto)
  rules!: DecisionRuleDto[];
}

export class WorkflowOrchestrationDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WorkflowDefinitionDto)
  workflowDefinitions!: WorkflowDefinitionDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WorkflowDetailDto)
  workflowDetails!: WorkflowDetailDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DecisionTableDto)
  decisionTables!: DecisionTableDto[];
}

// Events and Notifications DTOs
export class EntityLifecycleEventDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/^[a-z]+\.[a-z]+(\.[a-z]+)?$/)
  eventName!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  primaryResource!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(300)
  triggerCondition!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(500)
  eventPayload!: string;

  @IsEnum(['Create', 'Update', 'Delete', 'N/A'])
  interaction!: 'Create' | 'Update' | 'Delete' | 'N/A';

  @IsOptional()
  @IsString()
  @MaxLength(300)
  fhirPathExpression?: string;
}

export class EventConsumerDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(100)
  consumerName!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(100)
  sourceEvent!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  fhirResource!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(300)
  triggerCondition!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(300)
  ourResponse!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(300)
  businessImpact!: string;
}

export class EventsNotificationsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EntityLifecycleEventDto)
  entityLifecycleEvents!: EntityLifecycleEventDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EventConsumerDto)
  eventConsumers?: EventConsumerDto[];
}

// UI Technical Requirements DTOs
export class ScreenSpecDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  name!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(300)
  purpose!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(500)
  screenComponents!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(200)
  performanceTarget!: string;
}

export class ComponentSpecDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  name!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(300)
  purpose!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  screen!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(500)
  dataElements!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(500)
  userActions!: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  note?: string;
}

export class NotificationSpecDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  name!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(300)
  purpose!: string;

  @IsEnum(['SMS', 'Email', 'Fax', 'In-App', 'External Vendor'])
  channel!: 'SMS' | 'Email' | 'Fax' | 'In-App' | 'External Vendor';

  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(500)
  dataElements!: string;
}

export class GeneratedDocumentSpecDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  name!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(300)
  purpose!: string;

  @IsEnum(['CSV', 'Word', 'PDF', 'Image', 'Other'])
  type!: 'CSV' | 'Word' | 'PDF' | 'Image' | 'Other';

  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(500)
  dataElements!: string;
}

export class UITechnicalRequirementsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ScreenSpecDto)
  screenSpecs!: ScreenSpecDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ComponentSpecDto)
  componentSpecs!: ComponentSpecDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => NotificationSpecDto)
  notificationSpecs!: NotificationSpecDto[];

  @IsOptional()
  generatedDocumentSpecs?: GeneratedDocumentSpecDto[] | string;
}

// Performance Scale DTOs
export class PerformanceTargetDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(200)
  userAction!: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^<\s*\d+(\.\d+)?\s*(ms|seconds?|minutes?)$/)
  p50Target!: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^<\s*\d+(\.\d+)?\s*(ms|seconds?|minutes?)$/)
  p99Target!: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  notes?: string;
}

export class LoadProjectionDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(100)
  metric!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  projectedVolume!: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  peak?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  notes?: string;
}

export class DataRetentionDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  dataType!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  retentionPeriod!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(200)
  archivalStrategy!: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  notes?: string;
}

export class GrowthProjectionDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  data!: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^\d+(\.\d+)?\s*(KB|MB|GB|TB)\s+per\s+(day|week|month|year)$/)
  storageGrowthRate!: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^\d+(\.\d+)?\s*(KB|MB|GB|TB)$/)
  hotStorageRequirement!: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^\d+(\.\d+)?\s*(KB|MB|GB|TB)$/)
  annualColdStorageRequirement!: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  notes?: string;
}

export class PerformanceScaleDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PerformanceTargetDto)
  performanceTargets!: PerformanceTargetDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LoadProjectionDto)
  loadProjections!: LoadProjectionDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DataRetentionDto)
  dataRetention!: DataRetentionDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GrowthProjectionDto)
  growthProjections!: GrowthProjectionDto[];
}

// Testing Quality DTOs
export class TestScenarioDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(200)
  name!: string;

  @IsEnum(['Happy Path', 'Failure'])
  type!: 'Happy Path' | 'Failure';

  @IsArray()
  @IsString({ each: true })
  @MinLength(5, { each: true })
  @MaxLength(300, { each: true })
  given!: string[];

  @IsArray()
  @IsString({ each: true })
  @MinLength(5, { each: true })
  @MaxLength(300, { each: true })
  when!: string[];

  @IsArray()
  @IsString({ each: true })
  @MinLength(5, { each: true })
  @MaxLength(300, { each: true })
  then!: string[];
}

export class TestScenarioGroupDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(200)
  feature!: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TestScenarioDto)
  scenarios!: TestScenarioDto[];
}

export class ProductionSmokeTestDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(200)
  workflow!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(300)
  reason!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(500)
  keyChecks!: string;
}

export class MonitoringAlertDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(200)
  metric!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  alertThreshold!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(300)
  action!: string;
}

export class TestingQualityDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TestScenarioGroupDto)
  testScenarios!: TestScenarioGroupDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductionSmokeTestDto)
  productionSmokeTests!: ProductionSmokeTestDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MonitoringAlertDto)
  monitoringAlerting!: MonitoringAlertDto[];
}

// Risks Mitigations DTOs
export class TechnicalRiskDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(500)
  risk!: string;

  @IsEnum(['Product', 'Technology', 'Other'])
  identifiedBy!: 'Product' | 'Technology' | 'Other';

  @IsEnum(['Low', 'Medium', 'High', 'Critical'])
  impact!: 'Low' | 'Medium' | 'High' | 'Critical';

  @IsEnum(['Low', 'Medium', 'High'])
  probability!: 'Low' | 'Medium' | 'High';

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(500)
  mitigationStrategy!: string;
}

export class RisksMitigationsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TechnicalRiskDto)
  technicalRisks!: TechnicalRiskDto[];
}

// Open Questions DTOs
export class ArchitectureQuestionDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(500)
  question!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(300)
  impactOnArchitecture!: string;

  @IsEnum(['Small', 'Medium', 'Large'])
  sizingImpact!: 'Small' | 'Medium' | 'Large';

  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(100)
  needByWhen!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  answer?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  answeredBy?: string;

  @IsOptional()
  @IsString()
  answeredOn?: string;
}

export class OpenQuestionsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ArchitectureQuestionDto)
  architectureQuestions!: ArchitectureQuestionDto[];
}
