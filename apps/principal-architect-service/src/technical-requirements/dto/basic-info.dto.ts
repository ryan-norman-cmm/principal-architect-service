import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsArray,
  IsIn,
  MinLength,
  MaxLength,
} from 'class-validator';

export class BasicinfoDto {
  @IsNotEmpty()
  @IsString()
  @MinLength(20)
  @MaxLength(500)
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
