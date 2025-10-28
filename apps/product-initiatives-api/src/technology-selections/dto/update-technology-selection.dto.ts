import { IsOptional, ValidateNested, IsObject } from 'class-validator';
import { Type } from 'class-transformer';
import type { TechnologyCategory } from '../enums/technology-category.enum';
import type { Alternative } from '../interfaces/alternative.interface';
import type { UsageGuidelines } from '../interfaces/usage-guidelines.interface';
import type { Resources } from '../interfaces/resources.interface';

export class UpdateTechnologySelectionDto {
  category?: TechnologyCategory;
  name?: string;
  version?: string;
  rationale?: string;
  decisionDate?: Date;
  alternatives?: Alternative[];
  references?: string[];

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => Object)
  usageGuidelines?: UsageGuidelines;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => Object)
  resources?: Resources;
}
