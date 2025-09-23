import {
  IsString,
  IsOptional,
  IsArray,
  IsEnum,
  MinLength,
  MaxLength,
  ValidateNested,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum ProductRequirementsStatus {
  DRAFT = 'Draft',
  REVIEW = 'Review',
  APPROVED = 'Approved',
  FINAL = 'Final',
}

class MetadataDto {
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  productName!: string;

  @IsString()
  @MinLength(10)
  @MaxLength(300)
  purpose!: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  targetRelease?: string;

  @IsEnum(ProductRequirementsStatus)
  status!: ProductRequirementsStatus;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  owner!: string;

  @IsOptional()
  @IsString()
  created?: string;

  @IsOptional()
  @IsString()
  lastModified?: string;
}

class ProductDefinitionDto {
  @IsString()
  @MinLength(20)
  @MaxLength(500)
  problemStatement!: string;

  @IsString()
  @MinLength(20)
  @MaxLength(500)
  solutionOverview!: string;

  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(1)
  targetUsers!: string[];

  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(300)
  valueProposition?: string;
}

class EpicDto {
  @IsString()
  @MinLength(5)
  @MaxLength(100)
  title!: string;

  @IsString()
  @MinLength(10)
  @MaxLength(300)
  description!: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  userStories?: string[];
}

class UserStoriesDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EpicDto)
  epics?: EpicDto[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  acceptanceCriteria?: string[];
}

class SuccessMetricDto {
  @IsString()
  @MinLength(5)
  @MaxLength(100)
  metric!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(50)
  target!: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  timeframe?: string;
}

class BusinessRequirementsDto {
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  businessGoals?: string[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SuccessMetricDto)
  successMetrics?: SuccessMetricDto[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  constraints?: string[];
}

class UserJourneyDto {
  @IsString()
  @MinLength(5)
  @MaxLength(100)
  journeyName!: string;

  @IsArray()
  @IsString({ each: true })
  steps!: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  painPoints?: string[];
}

class UserExperienceDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UserJourneyDto)
  userJourneys?: UserJourneyDto[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  designPrinciples?: string[];
}

class TechnicalConsiderationsDto {
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  platformRequirements?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  integrationRequirements?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  performanceRequirements?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  securityRequirements?: string[];
}

class StakeholderDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  role!: string;

  @IsOptional()
  @IsString()
  @MinLength(5)
  @MaxLength(200)
  responsibility?: string;
}

class StakeholdersDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StakeholderDto)
  primaryStakeholders?: StakeholderDto[];

  @IsOptional()
  @IsString()
  @MaxLength(300)
  communicationPlan?: string;
}

export enum RiskLevel {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
}

class IdentifiedRiskDto {
  @IsString()
  @MinLength(10)
  @MaxLength(200)
  riskDescription!: string;

  @IsEnum(RiskLevel)
  probability!: RiskLevel;

  @IsEnum(RiskLevel)
  impact!: RiskLevel;

  @IsString()
  @MinLength(10)
  @MaxLength(200)
  mitigation!: string;
}

class RisksDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => IdentifiedRiskDto)
  identifiedRisks?: IdentifiedRiskDto[];
}

export class CreateProductRequirementsDto {
  @ValidateNested()
  @Type(() => MetadataDto)
  metadata!: MetadataDto;

  @ValidateNested()
  @Type(() => ProductDefinitionDto)
  productDefinition!: ProductDefinitionDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => UserStoriesDto)
  userStories?: UserStoriesDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => BusinessRequirementsDto)
  businessRequirements?: BusinessRequirementsDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => UserExperienceDto)
  userExperience?: UserExperienceDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => TechnicalConsiderationsDto)
  technicalConsiderations?: TechnicalConsiderationsDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => StakeholdersDto)
  stakeholders?: StakeholdersDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => RisksDto)
  risks?: RisksDto;
}
