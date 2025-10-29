import { IsOptional, IsEnum, IsString, IsArray } from 'class-validator';
import { ADRStatus } from '@product-initiatives-api/architecture-decision-records-models';

export class QueryADRsDto {
  @IsOptional()
  @IsEnum(ADRStatus)
  status?: ADRStatus;

  @IsOptional()
  @IsString()
  owner?: string;

  @IsOptional()
  @IsString()
  year?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsString()
  keyword?: string;

  @IsOptional()
  @IsString()
  dateFrom?: string;

  @IsOptional()
  @IsString()
  dateTo?: string;
}
