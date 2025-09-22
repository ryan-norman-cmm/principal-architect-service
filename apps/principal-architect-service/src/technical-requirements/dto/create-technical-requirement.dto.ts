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
} from 'class-validator';
import { Type } from 'class-transformer';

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

  @IsEnum(['Draft', 'Review', 'Approved', 'Final'])
  status!: 'Draft' | 'Review' | 'Approved' | 'Final';

  @IsOptional()
  @IsDateString()
  created?: string;
}

export class BasicInfoDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(20)
  @MaxLength(500)
  description!: string;

  @IsEnum(['Low', 'Medium', 'High', 'Critical'])
  priority!: 'Low' | 'Medium' | 'High' | 'Critical';

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MinLength(1, { each: true })
  @MaxLength(50, { each: true })
  tags?: string[];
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
}
