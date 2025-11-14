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
import {
  ADRStatus,
  type ADROverview,
  type ADRProblemStatement,
  type ADROption,
  type ADRDecisionOutcome,
  type ADRImplementationPlan,
  type ADRARBReview,
  type EvaluationCriteriaMap,
} from '@product-initiatives-api/architecture-decision-records-models';
import { DependencyDto } from './dependency.dto';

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
  evaluationCriteria?: EvaluationCriteriaMap;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => Object)
  decisionOutcome?: ADRDecisionOutcome | null;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => RelatedInformationDto)
  relatedInformation?: RelatedInformationDto | null;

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

/**
 * Related Information DTO
 *
 * Contains dependencies and references for an ADR.
 */
class RelatedInformationDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DependencyDto)
  dependencies?: DependencyDto[];

  @IsOptional()
  @IsArray()
  references?: Array<{ reference: string; link: string; type: string }>;
}
