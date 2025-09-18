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
  RequirementStatus,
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

// Comprehensive Technical Requirements DTO - No Legacy Fields
export class CreateTechnicalRequirementDto {
  // All comprehensive schema fields are required
  @IsNotEmpty({ message: 'Metadata is required' })
  @ValidateNested({ message: 'Metadata must be a valid object' })
  @Type(() => MetadataDto)
  metadata!: MetadataDto;

  @IsNotEmpty({ message: 'Assumptions are required' })
  @IsArray({ message: 'Assumptions must be an array' })
  @IsString({ each: true, message: 'Each assumption must be a string' })
  @MaxLength(500, {
    each: true,
    message: 'Each assumption must not exceed 500 characters',
  })
  assumptions!: string[];

  @IsNotEmpty({ message: 'Problem solution context is required' })
  @ValidateNested({
    message: 'Problem solution context must be a valid object',
  })
  @Type(() => ProblemContextDto)
  problemSolutionContext!: ProblemContextDto;

  @IsNotEmpty({ message: 'Security authentication is required' })
  @ValidateNested({ message: 'Security authentication must be a valid object' })
  @Type(() => SecurityDto)
  securityAuthentication!: SecurityDto;

  @IsNotEmpty({ message: 'Service dependencies are required' })
  @ValidateNested({ message: 'Service dependencies must be a valid object' })
  @Type(() => ServiceDependenciesDto)
  serviceDependencies!: ServiceDependenciesDto;

  // Comprehensive schema fields (using unknown for complex nested structures)
  @IsNotEmpty({ message: 'Healthcare standards are required' })
  healthcareStandards!: unknown;

  @IsNotEmpty({ message: 'Workflow orchestration is required' })
  workflowOrchestration!: unknown;

  @IsNotEmpty({ message: 'Events notifications are required' })
  eventsNotifications!: unknown;

  @IsNotEmpty({ message: 'UI technical requirements are required' })
  uiTechnicalRequirements!: unknown;

  @IsNotEmpty({ message: 'Performance scale is required' })
  performanceScale!: unknown;

  @IsNotEmpty({ message: 'Testing quality is required' })
  testingQuality!: unknown;

  @IsNotEmpty({ message: 'Risks mitigations are required' })
  risksMitigations!: unknown;

  @IsNotEmpty({ message: 'Open questions are required' })
  openQuestions!: unknown;
}

// Update DTO - All comprehensive fields optional for partial updates
export class UpdateTechnicalRequirementDto {
  @IsOptional()
  @ValidateNested({ message: 'Metadata must be a valid object' })
  @Type(() => MetadataDto)
  metadata?: MetadataDto;

  @IsOptional()
  @IsArray({ message: 'Assumptions must be an array' })
  @IsString({ each: true, message: 'Each assumption must be a string' })
  assumptions?: string[];

  @IsOptional()
  @ValidateNested({
    message: 'Problem solution context must be a valid object',
  })
  @Type(() => ProblemContextDto)
  problemSolutionContext?: ProblemContextDto;

  @IsOptional()
  @ValidateNested({ message: 'Security authentication must be a valid object' })
  @Type(() => SecurityDto)
  securityAuthentication?: SecurityDto;

  @IsOptional()
  @ValidateNested({ message: 'Service dependencies must be a valid object' })
  @Type(() => ServiceDependenciesDto)
  serviceDependencies?: ServiceDependenciesDto;

  // All comprehensive schema fields as optional unknown for updates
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
  openQuestions?: unknown;
}
