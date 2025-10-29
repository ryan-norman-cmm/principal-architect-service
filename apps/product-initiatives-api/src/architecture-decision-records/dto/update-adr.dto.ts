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
import { ADRStatus } from '../enums/adr-status.enum';
import type { ADROverview } from '../interfaces/adr-overview.interface';
import type { ADRProblemStatement } from '../interfaces/adr-problem-statement.interface';
import type { ADROption } from '../interfaces/adr-option.interface';
import type { ADRDecisionOutcome } from '../interfaces/adr-decision-outcome.interface';
import type { ADRImplementationPlan } from '../interfaces/adr-implementation-plan.interface';
import type { ADRARBReview } from '../interfaces/adr-arb-review.interface';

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
}
