import type { TechnologyCategory } from '../enums/technology-category.enum';
import type { Alternative } from '../interfaces/alternative.interface';

export class UpdateTechnologySelectionDto {
  category?: TechnologyCategory;
  name?: string;
  version?: string;
  rationale?: string;
  decisionDate?: Date;
  alternatives?: Alternative[];
  references?: string[];
}
