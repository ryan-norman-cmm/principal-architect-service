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
import { ProductRequirementsStatus } from './create-product-requirements.dto';

class UpdateMetadataDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  productName?: string;

  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(300)
  purpose?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  targetRelease?: string;

  @IsOptional()
  @IsEnum(ProductRequirementsStatus)
  status?: ProductRequirementsStatus;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  owner?: string;

  @IsOptional()
  @IsString()
  created?: string;

  @IsOptional()
  @IsString()
  lastModified?: string;
}

class UpdateProductDefinitionDto {
  @IsOptional()
  @IsString()
  @MinLength(20)
  @MaxLength(500)
  problemStatement?: string;

  @IsOptional()
  @IsString()
  @MinLength(20)
  @MaxLength(500)
  solutionOverview?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(1)
  targetUsers?: string[];

  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(300)
  valueProposition?: string;
}

export class UpdateProductRequirementsDto {
  @IsOptional()
  @ValidateNested()
  @Type(() => UpdateMetadataDto)
  metadata?: UpdateMetadataDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => UpdateProductDefinitionDto)
  productDefinition?: UpdateProductDefinitionDto;

  // Note: For other optional nested objects, they would also need update-specific DTOs
  // But for now, we'll keep them as optional using unknown to avoid breaking changes
  @IsOptional()
  userStories?: unknown;

  @IsOptional()
  businessRequirements?: unknown;

  @IsOptional()
  userExperience?: unknown;

  @IsOptional()
  technicalConsiderations?: unknown;

  @IsOptional()
  stakeholders?: unknown;

  @IsOptional()
  risks?: unknown;
}
