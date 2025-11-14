import { IsString, IsEnum, MinLength, MaxLength } from 'class-validator';
import { DependencyStatus } from '@product-initiatives-api/architecture-decision-records-models';

/**
 * Data Transfer Object for ADR Dependencies
 *
 * Dependencies should only be added when an ADR reaches a decision state
 * (approved, rejected, or superseded). Draft ADRs should not have dependencies.
 */
export class DependencyDto {
  @IsString()
  @MinLength(3)
  @MaxLength(150)
  dependency!: string;

  @IsString()
  @MinLength(10)
  @MaxLength(250)
  details!: string;

  @IsEnum(DependencyStatus, {
    message: `status must be one of: ${Object.values(DependencyStatus).join(
      ', '
    )}`,
  })
  status!: DependencyStatus;
}
