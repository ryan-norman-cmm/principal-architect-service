import { PartialType } from '@nestjs/mapped-types';
import { CreateTechnicalRequirementDto } from './create-technical-requirement.dto';

export class UpdateTechnicalRequirementDto extends PartialType(
  CreateTechnicalRequirementDto
) {}
