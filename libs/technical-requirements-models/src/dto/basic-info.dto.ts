import {
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
  IsIn,
  IsOptional,
  IsArray,
} from 'class-validator';

export class BasicInfoDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(500)
  @MinLength(20)
  description!: string;

  @IsNotEmpty()
  @IsString()
  @IsIn(['Low', 'Medium', 'High', 'Critical'])
  priority!: 'Low' | 'Medium' | 'High' | 'Critical';

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}
