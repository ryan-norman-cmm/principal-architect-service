import type { TechnologySelection } from '../entities/technology-selection.entity';

export interface SearchSnippet {
  field: string;
  text: string;
  matchStart: number;
  matchEnd: number;
}

export class TechnologySelectionSearchResult {
  selection: TechnologySelection;
  relevanceScore: number;
  snippet?: SearchSnippet;

  constructor(
    selection: TechnologySelection,
    relevanceScore: number,
    snippet?: SearchSnippet
  ) {
    this.selection = selection;
    this.relevanceScore = relevanceScore;
    this.snippet = snippet;
  }
}
