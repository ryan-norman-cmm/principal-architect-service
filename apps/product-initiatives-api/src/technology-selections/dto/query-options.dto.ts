import type { TechnologyCategory } from '../enums/technology-category.enum';

export class QueryOptionsDto {
  category?: TechnologyCategory;
  includeDeprecated?: boolean;
  limit?: number;
  offset?: number;
}
