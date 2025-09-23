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
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum BusinessRuleDocumentStatus {
  DRAFT = 'Draft',
  REVIEW = 'Review',
  APPROVED = 'Approved',
  FINAL = 'Final',
}

export class MetadataDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(200)
  documentName!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(200)
  productInitiative!: string;

  @IsEnum(BusinessRuleDocumentStatus)
  status!: BusinessRuleDocumentStatus;

  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(100)
  owner!: string;

  @IsOptional()
  @IsDateString()
  createdDate?: string;

  @IsOptional()
  @IsDateString()
  lastModified?: string;
}

export class ScopeDefinitionDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(20)
  @MaxLength(1000)
  problemStatement!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(20)
  @MaxLength(1000)
  scopeDescription!: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MinLength(5, { each: true })
  @MaxLength(200, { each: true })
  outOfScope?: string[];

  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  @MinLength(2, { each: true })
  @MaxLength(100, { each: true })
  @IsNotEmpty({ each: true })
  targetUsers!: string[];
}

export class BusinessRequirementsDto {
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  @MinLength(10, { each: true })
  @MaxLength(500, { each: true })
  @IsNotEmpty({ each: true })
  functionalRequirements!: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MinLength(10, { each: true })
  @MaxLength(500, { each: true })
  nonFunctionalRequirements?: string[];

  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  @MinLength(10, { each: true })
  @MaxLength(300, { each: true })
  @IsNotEmpty({ each: true })
  acceptanceCriteria!: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MinLength(5, { each: true })
  @MaxLength(200, { each: true })
  constraints?: string[];
}

export class AdditionalContextDto {
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MinLength(5, { each: true })
  @MaxLength(200, { each: true })
  dependencies?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MinLength(10, { each: true })
  @MaxLength(300, { each: true })
  assumptions?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MinLength(10, { each: true })
  @MaxLength(300, { each: true })
  risks?: string[];
}

export class CreateBusinessRuleDocumentDto {
  @ValidateNested()
  @Type(() => MetadataDto)
  @IsNotEmpty()
  metadata!: MetadataDto;

  @ValidateNested()
  @Type(() => ScopeDefinitionDto)
  @IsNotEmpty()
  scopeDefinition!: ScopeDefinitionDto;

  @ValidateNested()
  @Type(() => BusinessRequirementsDto)
  @IsNotEmpty()
  businessRequirements!: BusinessRequirementsDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => AdditionalContextDto)
  additionalContext?: AdditionalContextDto;
}
