import { IsNotEmpty } from 'class-validator';
import type { MetadataDto } from './metadata.dto';
import type { BasicinfoDto } from './basic-info.dto';

export class TechnicalrequirementDto {
  @IsNotEmpty()
  metadata!: MetadataDto;

  @IsNotEmpty()
  basicInfo!: BasicinfoDto;
}
