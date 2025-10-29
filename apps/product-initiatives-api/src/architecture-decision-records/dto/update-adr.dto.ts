import {
  IsOptional,
  IsArray,
  IsString,
  IsObject,
  ValidateNested,
  IsEnum,
  MinLength,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ADRStatus } from '@product-initiatives-api/architecture-decision-records-models';
import type {
  ADROverview,
  ADRProblemStatement,
  ADROption,
  ADRDecisionOutcome,
  ADRImplementationPlan,
  ADRARBReview,
} from '@product-initiatives-api/architecture-decision-records-models';

export class UpdateADRDto {
  @IsOptional()
  @IsString()
  @MinLength(10)
  title?: string;

  @IsOptional()
  @IsEnum(ADRStatus)
  status?: ADRStatus;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => Object)
  overview?: ADROverview;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => Object)
  problemStatement?: ADRProblemStatement;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(2)
  @ValidateNested({ each: true })
  @Type(() => Object)
  options?: ADROption[];

  @IsOptional()
  @IsObject()
  evaluationCriteria?: Record<string, unknown>;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => Object)
  decisionOutcome?: ADRDecisionOutcome | null;

  @IsOptional()
  @IsObject()
  relatedInformation?: {
    dependencies?: Array<{
      dependency: string;
      details: string;
      status: string;
    }>;
    references?: Array<{ reference: string; link: string; type: string }>;
  } | null;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => Object)
  implementationPlan?: ADRImplementationPlan | null;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => Object)
  arbReview?: ADRARBReview | null;

  @IsOptional()
  decisionDate?: Date | null;

  @IsOptional()
  @IsString()
  supersededBy?: string | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsString()
  confluencePageUrl?: string | null;
}
