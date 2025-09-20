import {
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
  IsIn,
  IsOptional,
} from 'class-validator';

export class MetadataDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  @MinLength(1)
  feature!: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(300)
  @MinLength(10)
  purpose!: string;

  @IsNotEmpty()
  @IsString()
  @IsIn(['Draft', 'Review', 'Approved', 'Final'])
  status!: 'Draft' | 'Review' | 'Approved' | 'Final';

  @IsOptional()
  @IsString()
  created?: string;
}
