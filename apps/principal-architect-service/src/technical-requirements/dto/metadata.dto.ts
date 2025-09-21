import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsIn,
  MinLength,
  MaxLength,
} from 'class-validator';

export class MetadataDto {
  @IsNotEmpty()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  feature!: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(10)
  @MaxLength(300)
  purpose!: string;

  @IsNotEmpty()
  @IsString()
  @IsIn(['Draft', 'Review', 'Approved', 'Final'])
  status!: 'Draft' | 'Review' | 'Approved' | 'Final';

  @IsOptional()
  @IsString()
  created?: string;
}
