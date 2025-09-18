// DTO Factory Functions for class-validator integration
// Generates class-validator DTOs from shared TypeScript interfaces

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
} from './enums';

// Factory function to create class-validator decorators for enum validation
// (Currently unused but kept for future extensibility)
// function createEnumValidator(enumObject: any) {
//   return IsIn(Object.values(enumObject));
// }

// Core DTO classes generated from shared interfaces
export class MetadataDto {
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

export class ProblemContextDto {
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

export class AssumptionDto {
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

export class OAuth2ScopeDto {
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

export class RoleBasedAccessDto {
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

export class SecurityDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OAuth2ScopeDto)
  oauth2Scopes?: OAuth2ScopeDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RoleBasedAccessDto)
  roleBasedAccess?: RoleBasedAccessDto[];
}

export class InternalServiceDto {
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

export class ExternalEndpointDto {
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

export class ExternalIntegrationsDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ExternalEndpointDto)
  outgoingEndpoints?: ExternalEndpointDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ExternalEndpointDto)
  incomingEndpoints?: ExternalEndpointDto[];
}

export class ServiceDependenciesDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InternalServiceDto)
  internalServices?: InternalServiceDto[];

  @IsOptional()
  @ValidateNested()
  @Type(() => ExternalIntegrationsDto)
  externalIntegrations?: ExternalIntegrationsDto;
}

// Main CreateTechnicalRequirementDto factory
export class CreateTechnicalRequirementDto {
  // Core required fields
  @IsString({ message: 'Title must be a string' })
  @IsNotEmpty({ message: 'Title is required' })
  @MaxLength(200, { message: 'Title must not exceed 200 characters' })
  title!: string;

  @IsString({ message: 'Description must be a string' })
  @IsNotEmpty({ message: 'Description is required' })
  @MaxLength(1000, { message: 'Description must not exceed 1000 characters' })
  description!: string;

  @IsOptional()
  @IsString({ message: 'Priority must be a string' })
  @IsIn(Object.values(Priority), {
    message: 'Priority must be one of: low, medium, high, critical',
  })
  priority?: Priority;

  @IsOptional()
  @IsString({ message: 'Status must be a string' })
  @IsIn(Object.values(Status), {
    message:
      'Status must be one of: draft, review, approved, rejected, archive',
  })
  status?: Status;

  @IsOptional()
  @IsString({ message: 'Project ID must be a string' })
  @MaxLength(100, { message: 'Project ID must not exceed 100 characters' })
  projectId?: string;

  // Core metadata is required
  @IsNotEmpty({ message: 'Metadata is required' })
  @ValidateNested({ message: 'Metadata must be a valid object' })
  @Type(() => MetadataDto)
  metadata!: MetadataDto;

  // Support both problemContext and problemSolutionContext
  @IsOptional()
  @ValidateNested({ message: 'Problem context must be a valid object' })
  @Type(() => ProblemContextDto)
  problemContext?: ProblemContextDto;

  @IsOptional()
  @ValidateNested({
    message: 'Problem solution context must be a valid object',
  })
  @Type(() => ProblemContextDto)
  problemSolutionContext?: ProblemContextDto;

  // Support both simple string array and structured assumptions
  @IsOptional()
  @IsArray({ message: 'Assumptions (simple) must be an array' })
  @IsString({ each: true, message: 'Each assumption must be a string' })
  @MaxLength(500, {
    each: true,
    message: 'Each assumption must not exceed 500 characters',
  })
  assumptionsSimple?: string[];

  @IsOptional()
  @IsArray({ message: 'Assumptions must be an array' })
  @ValidateNested({
    each: true,
    message: 'Each assumption must be a valid object',
  })
  @Type(() => AssumptionDto)
  assumptions?: AssumptionDto[];

  // Support both security and securityAuthentication
  @IsOptional()
  @ValidateNested({ message: 'Security must be a valid object' })
  @Type(() => SecurityDto)
  security?: SecurityDto;

  @IsOptional()
  @ValidateNested({ message: 'Security authentication must be a valid object' })
  @Type(() => SecurityDto)
  securityAuthentication?: SecurityDto;

  // Service dependencies
  @IsOptional()
  @ValidateNested({ message: 'Service dependencies must be a valid object' })
  @Type(() => ServiceDependenciesDto)
  serviceDependencies?: ServiceDependenciesDto;

  // Flexible fields for comprehensive data (no validation to allow any structure)
  @IsOptional()
  graphqlRequirements?: unknown;

  @IsOptional()
  healthcareStandards?: unknown;

  @IsOptional()
  workflowOrchestration?: unknown;

  @IsOptional()
  eventsNotifications?: unknown;

  @IsOptional()
  uiTechnicalRequirements?: unknown;

  @IsOptional()
  performanceScale?: unknown;

  @IsOptional()
  testingQuality?: unknown;

  @IsOptional()
  risksMitigations?: unknown;

  @IsOptional()
  openQuestionsStructured?: unknown;

  // Legacy fields for backward compatibility
  @IsOptional()
  fhirMapping?: unknown;

  @IsOptional()
  workflows?: unknown;

  @IsOptional()
  events?: unknown;

  @IsOptional()
  uiRequirements?: unknown;

  @IsOptional()
  performance?: unknown;

  @IsOptional()
  testing?: unknown;

  @IsOptional()
  risks?: unknown;

  @IsOptional()
  openQuestions?: unknown;
}

// Update DTO factory - same as Create but all fields optional
export class UpdateTechnicalRequirementDto {
  @IsOptional()
  @IsString({ message: 'Title must be a string' })
  @MaxLength(200, { message: 'Title must not exceed 200 characters' })
  title?: string;

  @IsOptional()
  @IsString({ message: 'Description must be a string' })
  @MaxLength(1000, { message: 'Description must not exceed 1000 characters' })
  description?: string;

  @IsOptional()
  @IsString({ message: 'Priority must be a string' })
  @IsIn(Object.values(Priority))
  priority?: Priority;

  @IsOptional()
  @IsString({ message: 'Status must be a string' })
  @IsIn(Object.values(Status))
  status?: Status;

  @IsOptional()
  @IsString({ message: 'Project ID must be a string' })
  @MaxLength(100, { message: 'Project ID must not exceed 100 characters' })
  projectId?: string;

  @IsOptional()
  @ValidateNested({ message: 'Metadata must be a valid object' })
  @Type(() => MetadataDto)
  metadata?: MetadataDto;

  @IsOptional()
  @ValidateNested({ message: 'Problem context must be a valid object' })
  @Type(() => ProblemContextDto)
  problemContext?: ProblemContextDto;

  @IsOptional()
  @ValidateNested({
    message: 'Problem solution context must be a valid object',
  })
  @Type(() => ProblemContextDto)
  problemSolutionContext?: ProblemContextDto;

  @IsOptional()
  @IsArray({ message: 'Assumptions (simple) must be an array' })
  @IsString({ each: true })
  assumptionsSimple?: string[];

  @IsOptional()
  @IsArray({ message: 'Assumptions must be an array' })
  @ValidateNested({ each: true })
  @Type(() => AssumptionDto)
  assumptions?: AssumptionDto[];

  @IsOptional()
  @ValidateNested({ message: 'Security must be a valid object' })
  @Type(() => SecurityDto)
  security?: SecurityDto;

  @IsOptional()
  @ValidateNested({ message: 'Security authentication must be a valid object' })
  @Type(() => SecurityDto)
  securityAuthentication?: SecurityDto;

  @IsOptional()
  @ValidateNested({ message: 'Service dependencies must be a valid object' })
  @Type(() => ServiceDependenciesDto)
  serviceDependencies?: ServiceDependenciesDto;

  // All other fields as optional unknown
  @IsOptional()
  graphqlRequirements?: unknown;

  @IsOptional()
  healthcareStandards?: unknown;

  @IsOptional()
  workflowOrchestration?: unknown;

  @IsOptional()
  eventsNotifications?: unknown;

  @IsOptional()
  uiTechnicalRequirements?: unknown;

  @IsOptional()
  performanceScale?: unknown;

  @IsOptional()
  testingQuality?: unknown;

  @IsOptional()
  risksMitigations?: unknown;

  @IsOptional()
  openQuestionsStructured?: unknown;

  @IsOptional()
  fhirMapping?: unknown;

  @IsOptional()
  workflows?: unknown;

  @IsOptional()
  events?: unknown;

  @IsOptional()
  uiRequirements?: unknown;

  @IsOptional()
  performance?: unknown;

  @IsOptional()
  testing?: unknown;

  @IsOptional()
  risks?: unknown;

  @IsOptional()
  openQuestions?: unknown;
}

// Export all DTOs for easy import
export {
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
};
