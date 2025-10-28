import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { TechnologySelection } from '../entities/technology-selection.entity';
import { CreateTechnologySelectionDto } from '../dto/create-technology-selection.dto';
import { UpdateTechnologySelectionDto } from '../dto/update-technology-selection.dto';
import { DeprecateTechnologySelectionDto } from '../dto/deprecate-technology-selection.dto';
import { TechnologyCategory } from '../enums/technology-category.enum';

@Injectable()
export class TechnologySelectionsService {
  constructor(
    @InjectRepository(TechnologySelection)
    private readonly repository: Repository<TechnologySelection>
  ) {}

  async create(
    dto: CreateTechnologySelectionDto
  ): Promise<TechnologySelection> {
    const selection = this.repository.create(dto);
    return this.repository.save(selection);
  }

  async findAll(): Promise<TechnologySelection[]> {
    return this.repository.find({
      order: { updatedAt: 'DESC' },
    });
  }

  async findByCategory(
    category: TechnologyCategory
  ): Promise<TechnologySelection[]> {
    return this.repository.find({
      where: { category },
      order: { updatedAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<TechnologySelection> {
    const selection = await this.repository.findOne({ where: { id } });
    if (!selection) {
      throw new NotFoundException(
        `Technology selection with ID "${id}" not found`
      );
    }
    return selection;
  }

  async update(
    id: string,
    dto: UpdateTechnologySelectionDto
  ): Promise<TechnologySelection> {
    const selection = await this.findOne(id);
    Object.assign(selection, dto);
    return this.repository.save(selection);
  }

  async deprecate(
    id: string,
    dto: DeprecateTechnologySelectionDto
  ): Promise<TechnologySelection> {
    const selection = await this.findOne(id);
    selection.isDeprecated = true;
    if (dto.replacementId) {
      selection.replacementId = dto.replacementId;
    }
    return this.repository.save(selection);
  }

  async remove(id: string): Promise<void> {
    const selection = await this.findOne(id);
    await this.repository.remove(selection);
  }

  async search(keyword: string): Promise<TechnologySelection[]> {
    const searchPattern = `%${keyword}%`;
    return this.repository.find({
      where: [
        { name: Like(searchPattern) },
        { rationale: Like(searchPattern) },
      ],
      order: { updatedAt: 'DESC' },
    });
  }

  async searchWithRelevance(keyword: string): Promise<
    Array<{
      selection: TechnologySelection;
      relevanceScore: number;
      snippet?: { field: string; text: string };
    }>
  > {
    const searchPattern = `%${keyword}%`;
    const results = await this.repository.find({
      where: [
        { name: Like(searchPattern) },
        { rationale: Like(searchPattern) },
      ],
    });

    // Calculate relevance score and extract snippets
    return results
      .map(selection => {
        let relevanceScore = 0;
        let snippet: { field: string; text: string } | undefined;

        const lowerKeyword = keyword.toLowerCase();

        // Exact match in name = highest score
        if (selection.name.toLowerCase() === lowerKeyword) {
          relevanceScore += 100;
          snippet = { field: 'name', text: selection.name };
        }
        // Name starts with keyword = high score
        else if (selection.name.toLowerCase().startsWith(lowerKeyword)) {
          relevanceScore += 80;
          snippet = { field: 'name', text: selection.name };
        }
        // Name contains keyword = medium score
        else if (selection.name.toLowerCase().includes(lowerKeyword)) {
          relevanceScore += 50;
          snippet = { field: 'name', text: selection.name };
        }

        // Rationale contains keyword = add to score
        if (selection.rationale.toLowerCase().includes(lowerKeyword)) {
          relevanceScore += 30;
          if (!snippet) {
            // Extract snippet from rationale
            const index = selection.rationale
              .toLowerCase()
              .indexOf(lowerKeyword);
            const start = Math.max(0, index - 50);
            const end = Math.min(
              selection.rationale.length,
              index + keyword.length + 50
            );
            let snippetText = selection.rationale.substring(start, end);
            if (start > 0) snippetText = `...${snippetText}`;
            if (end < selection.rationale.length) snippetText += '...';
            snippet = { field: 'rationale', text: snippetText };
          }
        }

        // Category matches = bonus
        if (selection.category.toLowerCase().includes(lowerKeyword)) {
          relevanceScore += 20;
        }

        // Version matches = small bonus
        if (selection.version.toLowerCase().includes(lowerKeyword)) {
          relevanceScore += 10;
        }

        return { selection, relevanceScore, snippet };
      })
      .filter(result => result.relevanceScore > 0)
      .sort((a, b) => b.relevanceScore - a.relevanceScore);
  }
}
