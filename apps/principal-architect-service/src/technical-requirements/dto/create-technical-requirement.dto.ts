import { Type } from 'class-transformer';
import { ValidateNested } from 'class-validator';
import {
  MetadataDto,
  BasicInfoDto,
} from '@principal-architect-service/technical-requirements-models';

export class CreateTechnicalRequirementDto {
  @ValidateNested()
  @Type(() => MetadataDto)
  metadata!: MetadataDto;

  @ValidateNested()
  @Type(() => BasicInfoDto)
  basicInfo!: BasicInfoDto;
}
