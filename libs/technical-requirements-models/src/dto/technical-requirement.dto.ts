import { IsNotEmpty, ValidateNested } from 'class-validator';

export class TechnicalRequirementDto {
  @IsNotEmpty()
  @ValidateNested()
  metadata!: object;

  @IsNotEmpty()
  @ValidateNested()
  basicInfo!: object;
}
