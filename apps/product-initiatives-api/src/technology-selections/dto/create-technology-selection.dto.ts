import type { TechnologyCategory } from '../enums/technology-category.enum';
import type { Alternative } from '../interfaces/alternative.interface';
import type { UsageGuidelines } from '../interfaces/usage-guidelines.interface';
import type { Resources } from '../interfaces/resources.interface';

export class CreateTechnologySelectionDto {
  category!: TechnologyCategory;
  name!: string;
  version!: string;
  rationale!: string;
  decisionDate!: Date;
  alternatives?: Alternative[];
  references?: string[];
  usageGuidelines?: UsageGuidelines;
  resources?: Resources;
}
