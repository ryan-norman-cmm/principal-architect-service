import {
  IsString,
  IsEnum,
  IsOptional,
  IsArray,
  MinLength,
  MaxLength,
  ValidateNested,
  IsNotEmpty,
  IsDateString,
  Matches,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  WorkflowOrchestrationDto,
  EventsNotificationsDto,
  UITechnicalRequirementsDto,
  PerformanceScaleDto,
  TestingQualityDto,
  RisksMitigationsDto,
  OpenQuestionsDto,
} from './additional-requirement-sections.dto';

export enum TechnicalRequirementStatus {
  DRAFT = 'Draft',
  REVIEW = 'Review',
  APPROVED = 'Approved',
  FINAL = 'Final',
}

export enum Priority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  CRITICAL = 'Critical',
}

export enum AccessType {
  READ = 'Read',
  WRITE = 'Write',
  FULL = 'Full',
}

export enum IntegrationPattern {
  EXTERNAL = 'External',
  ACQUISITION = 'Acquisition',
  LEGACY = 'Legacy',
}

export enum ApiType {
  REST = 'REST',
  KAFKA = 'Kafka',
  GRAPHQL = 'GraphQL',
  SOAP = 'SOAP',
}

export enum EventType {
  WEBHOOK = 'Webhook',
  KAFKA = 'Kafka',
  WEBSOCKET = 'WebSocket',
}

export enum FhirReadOperation {
  FHIR_READ = 'FHIR Read',
  FHIR_SEARCH = 'FHIR Search',
  NON_FHIR = 'Non-FHIR',
}

export enum FhirWriteOperation {
  FHIR_CREATE = 'FHIR Create',
  FHIR_UPDATE = 'FHIR Update',
  FHIR_DELETE = 'FHIR Delete',
  NON_FHIR = 'Non-FHIR',
}

export class MetadataDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(100)
  feature!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(300)
  purpose!: string;

  @IsEnum(TechnicalRequirementStatus)
  status!: TechnicalRequirementStatus;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  targetRelease?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  businessRulesDocument?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  productRequirements?: string;

  @IsOptional()
  @IsDateString()
  created?: string;

  @IsOptional()
  @IsDateString()
  approved?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  technicalLead?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  productManager?: string;
}

export class BasicInfoDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(20)
  @MaxLength(500)
  description!: string;

  @IsEnum(Priority)
  priority!: Priority;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MinLength(1, { each: true })
  @MaxLength(50, { each: true })
  tags?: string[];
}

// Problem Solution Context DTOs
export class ProblemSolutionContextDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(20)
  @MaxLength(1000)
  businessProblem!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(20)
  @MaxLength(1000)
  highLevelTechnicalApproach!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(20)
  @MaxLength(1000)
  keyTechnicalChallenges!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(20)
  @MaxLength(1000)
  solutionArchitecture!: string;
}

// Security Authentication DTOs
export class OAuth2ScopeDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/^(patient|user|system)\/[A-Za-z]+\.(read|write|rs|cruds|\*)$/)
  scope!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(300)
  purpose!: string;

  @IsArray()
  @IsString({ each: true })
  @MinLength(2, { each: true })
  @MaxLength(100, { each: true })
  userRoles!: string[];
}

export class RoleBasedAccessControlDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(100)
  userRole!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(100)
  controlName!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  dataResource!: string;

  @IsEnum(AccessType)
  accessLevel!: 'Read' | 'Write' | 'Full';

  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(200)
  contextRestrictions!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(200)
  requiredScope!: string;
}

export class SecurityAuthenticationDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OAuth2ScopeDto)
  oauth2Scopes!: OAuth2ScopeDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RoleBasedAccessControlDto)
  roleBasedAccessControls!: RoleBasedAccessControlDto[];
}

// Service Dependencies DTOs
export class InternalServiceDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  service!: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^(GET|POST|PUT|DELETE) \/fhir\//)
  fhirEndpoint!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(300)
  purpose!: string;
}

export class ExternalEndpointDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  system!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(100)
  endpoint!: string;

  @IsEnum(IntegrationPattern)
  type!: 'External' | 'Acquisition' | 'Legacy';

  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(100)
  authentication!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(300)
  purpose!: string;
}

export class OutgoingEndpointDto extends ExternalEndpointDto {
  @IsEnum(ApiType)
  apiType!: 'REST' | 'Kafka' | 'GraphQL' | 'SOAP';
}

export class IncomingEndpointDto extends ExternalEndpointDto {
  @IsEnum(EventType)
  apiType!: 'Webhook' | 'Kafka' | 'WebSocket';
}

export class ExternalIntegrationsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OutgoingEndpointDto)
  outgoingEndpoints!: OutgoingEndpointDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => IncomingEndpointDto)
  incomingEndpoints!: IncomingEndpointDto[];
}

export class GraphQLQueryDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  queryName!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(300)
  purpose!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(200)
  dataResources!: string;

  @IsEnum(FhirReadOperation)
  operationType!: 'FHIR Read' | 'FHIR Search' | 'Non-FHIR';
}

export class GraphQLMutationDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  mutationName!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(300)
  purpose!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(200)
  operation!: string;

  @IsEnum(FhirWriteOperation)
  operationType!: 'FHIR Create' | 'FHIR Update' | 'FHIR Delete' | 'Non-FHIR';
}

export class GraphQLRequirementsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GraphQLQueryDto)
  requiredQueries!: GraphQLQueryDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GraphQLMutationDto)
  requiredMutations!: GraphQLMutationDto[];
}

export class ServiceDependenciesDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InternalServiceDto)
  internalServices!: InternalServiceDto[];

  @ValidateNested()
  @Type(() => ExternalIntegrationsDto)
  externalIntegrations!: ExternalIntegrationsDto;

  @ValidateNested()
  @Type(() => GraphQLRequirementsDto)
  graphqlRequirements!: GraphQLRequirementsDto;
}

// Healthcare Standards DTOs
export class FHIRResourceMappingDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(200)
  useCase!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  fhirResource!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  profile!: string;
}

export class HealthcareStandardsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FHIRResourceMappingDto)
  fhirResourceMapping!: FHIRResourceMappingDto[];
}

export class CreateTechnicalRequirementDto {
  @ValidateNested()
  @Type(() => MetadataDto)
  @IsNotEmpty()
  metadata!: MetadataDto;

  @ValidateNested()
  @Type(() => BasicInfoDto)
  @IsNotEmpty()
  basicInfo!: BasicInfoDto;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MinLength(10, { each: true })
  @MaxLength(500, { each: true })
  assumptions?: string[];

  @IsOptional()
  @ValidateNested()
  @Type(() => ProblemSolutionContextDto)
  problemSolutionContext?: ProblemSolutionContextDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => SecurityAuthenticationDto)
  securityAuthentication?: SecurityAuthenticationDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => ServiceDependenciesDto)
  serviceDependencies?: ServiceDependenciesDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => HealthcareStandardsDto)
  healthcareStandards?: HealthcareStandardsDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => WorkflowOrchestrationDto)
  workflowOrchestration?: WorkflowOrchestrationDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => EventsNotificationsDto)
  eventsNotifications?: EventsNotificationsDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => UITechnicalRequirementsDto)
  uiTechnicalRequirements?: UITechnicalRequirementsDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => PerformanceScaleDto)
  performanceScale?: PerformanceScaleDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => TestingQualityDto)
  testingQuality?: TestingQualityDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => RisksMitigationsDto)
  risksMitigations?: RisksMitigationsDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => OpenQuestionsDto)
  openQuestions?: OpenQuestionsDto;
}
