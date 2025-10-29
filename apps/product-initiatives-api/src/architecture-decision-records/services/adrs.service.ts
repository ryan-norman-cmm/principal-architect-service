import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { ArchitectureDecisionRecord } from '../entities/adr.entity';
import { CreateADRDto } from '../dto/create-adr.dto';
import { UpdateADRDto } from '../dto/update-adr.dto';
import { QueryADRsDto } from '../dto/query-adrs.dto';
import { ADRStatus } from '@product-initiatives-api/architecture-decision-records-models';
import { ADRConfluencePublisherService } from './adr-confluence-publisher.service';
import { PublishADRResult } from '../interfaces/publish-adr-result.interface';

@Injectable()
export class ADRsService {
  // Status transition map: defines valid state transitions
  private readonly statusTransitions: Record<ADRStatus, ADRStatus[]> = {
    [ADRStatus.DRAFT]: [ADRStatus.UNDER_REVIEW, ADRStatus.REJECTED],
    [ADRStatus.UNDER_REVIEW]: [
      ADRStatus.DRAFT,
      ADRStatus.APPROVED,
      ADRStatus.REJECTED,
    ],
    [ADRStatus.APPROVED]: [ADRStatus.SUPERSEDED],
    [ADRStatus.REJECTED]: [ADRStatus.DRAFT],
    [ADRStatus.SUPERSEDED]: [],
  };

  constructor(
    @InjectRepository(ArchitectureDecisionRecord)
    private readonly repository: Repository<ArchitectureDecisionRecord>,
    private readonly confluencePublisher: ADRConfluencePublisherService
  ) {}

  async create(dto: CreateADRDto): Promise<ArchitectureDecisionRecord> {
    // Validate template compliance
    this.validateTemplateCompliance(dto);

    // Generate ADR ID
    const adrId = await this.generateADRId();

    // Check for duplicate title
    const existingByTitle = await this.repository.findOne({
      where: { title: dto.title },
    });
    if (existingByTitle) {
      throw new BadRequestException(
        `ADR with title "${dto.title}" already exists`
      );
    }

    const adr = this.repository.create({
      ...dto,
      adrId,
      status: dto.status || ADRStatus.DRAFT,
      tags: dto.tags || [],
    });

    return this.repository.save(adr);
  }

  async findAll(query?: QueryADRsDto): Promise<ArchitectureDecisionRecord[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const whereConditions: any = {};

    if (query?.status) {
      whereConditions.status = query.status;
    }

    if (query?.year) {
      // Filter by year in adrId (ADR-YYYY-NNN format)
      whereConditions.adrId = Like(`ADR-${query.year}-%`);
    }

    return this.repository.find({
      where: whereConditions,
      order: { updatedAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<ArchitectureDecisionRecord> {
    const adr = await this.repository.findOne({ where: { id } });
    if (!adr) {
      throw new NotFoundException(`ADR with ID "${id}" not found`);
    }
    return adr;
  }

  async update(
    id: string,
    dto: UpdateADRDto
  ): Promise<ArchitectureDecisionRecord> {
    const adr = await this.findOne(id);

    // Validate status transition if status is being updated
    if (dto.status && dto.status !== adr.status) {
      this.validateStatusTransition(adr.status, dto.status);
    }

    // Validate template compliance if relevant fields are updated
    if (dto.overview || dto.problemStatement || dto.options) {
      const updatedData = {
        overview: dto.overview || adr.overview,
        problemStatement: dto.problemStatement || adr.problemStatement,
        options: dto.options || adr.options,
      };
      this.validateTemplateCompliance(updatedData);
    }

    // Check for duplicate title if title is being updated
    if (dto.title && dto.title !== adr.title) {
      const existingByTitle = await this.repository.findOne({
        where: { title: dto.title },
      });
      if (existingByTitle) {
        throw new BadRequestException(
          `ADR with title "${dto.title}" already exists`
        );
      }
    }

    Object.assign(adr, dto);
    return this.repository.save(adr);
  }

  async search(
    keyword: string,
    _dateFrom?: string,
    _dateTo?: string
  ): Promise<ArchitectureDecisionRecord[]> {
    const searchPattern = `%${keyword}%`;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const whereConditions: any[] = [
      { title: Like(searchPattern) },
      { adrId: Like(searchPattern) },
    ];

    return this.repository.find({
      where: whereConditions,
      order: { updatedAt: 'DESC' },
    });
  }

  async searchWithRelevance(
    keyword: string,
    _dateFrom?: string,
    _dateTo?: string
  ): Promise<
    Array<{
      adr: ArchitectureDecisionRecord;
      relevanceScore: number;
      snippet?: string;
    }>
  > {
    const searchPattern = `%${keyword}%`;
    const results = await this.repository.find({
      where: [{ title: Like(searchPattern) }, { adrId: Like(searchPattern) }],
    });

    // Calculate relevance scores and extract snippets
    const scoredResults = results.map(adr => {
      let score = 0;
      let snippet: string | undefined;

      const lowerKeyword = keyword.toLowerCase();

      // Title scoring (highest weight)
      if (adr.title.toLowerCase() === lowerKeyword) {
        score += 100;
        snippet = adr.title;
      } else if (adr.title.toLowerCase().startsWith(lowerKeyword)) {
        score += 80;
        snippet = adr.title;
      } else if (adr.title.toLowerCase().includes(lowerKeyword)) {
        score += 60;
        snippet = this.extractSnippet(adr.title, keyword);
      }

      // Overview description scoring
      if (adr.overview?.description?.toLowerCase().includes(lowerKeyword)) {
        score += 50;
        if (!snippet) {
          snippet = this.extractSnippet(adr.overview.description, keyword);
        }
      }

      // Problem statement scoring
      const problemText = [
        adr.problemStatement?.need,
        adr.problemStatement?.challenge,
        adr.problemStatement?.decisionRequired,
      ]
        .filter(Boolean)
        .join(' ');
      if (problemText.toLowerCase().includes(lowerKeyword)) {
        score += 40;
        if (!snippet) {
          snippet = this.extractSnippet(problemText, keyword);
        }
      }

      // Options scoring
      const optionsText = adr.options
        ?.map(opt => `${opt.name} ${opt.overview}`)
        .join(' ');
      if (optionsText?.toLowerCase().includes(lowerKeyword)) {
        score += 30;
        if (!snippet) {
          snippet = this.extractSnippet(optionsText, keyword);
        }
      }

      // Decision outcome scoring
      if (
        adr.decisionOutcome?.selectedOption
          ?.toLowerCase()
          .includes(lowerKeyword)
      ) {
        score += 40;
        if (!snippet) {
          snippet = adr.decisionOutcome.selectedOption;
        }
      }

      return { adr, relevanceScore: score, snippet };
    });

    // Sort by relevance score descending
    return scoredResults.sort((a, b) => b.relevanceScore - a.relevanceScore);
  }

  private async generateADRId(): Promise<string> {
    const currentYear = new Date().getFullYear();
    const yearPattern = `ADR-${currentYear}-%`;

    // Count existing ADRs for current year
    const count = await this.repository.count({
      where: { adrId: Like(yearPattern) },
    });

    // Next sequence number (padded to 3 digits)
    const sequence = (count + 1).toString().padStart(3, '0');
    return `ADR-${currentYear}-${sequence}`;
  }

  private validateStatusTransition(
    currentStatus: ADRStatus,
    newStatus: ADRStatus
  ): void {
    const validTransitions = this.statusTransitions[currentStatus];

    if (!validTransitions.includes(newStatus)) {
      const validTransitionsText =
        validTransitions.length > 0
          ? validTransitions.join(', ')
          : 'none (terminal state)';

      throw new BadRequestException(
        `Invalid status transition: cannot move from "${currentStatus}" to "${newStatus}". ` +
          `Valid transitions from "${currentStatus}": ${validTransitionsText}. ` +
          `\n\nStatus transition rules:\n` +
          `• DRAFT → UNDER_REVIEW or REJECTED\n` +
          `• UNDER_REVIEW → DRAFT, APPROVED, or REJECTED\n` +
          `• APPROVED → SUPERSEDED (terminal state, cannot revert to draft)\n` +
          `• REJECTED → DRAFT\n` +
          `• SUPERSEDED → none (terminal state)`
      );
    }
  }

  private validateTemplateCompliance(data: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    overview: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    problemStatement: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    options: any;
  }): void {
    // Validate overview
    if (!data.overview) {
      throw new BadRequestException('Overview section is required');
    }
    if (!data.overview.description || data.overview.description.length < 50) {
      throw new BadRequestException(
        'Overview description must be at least 50 characters'
      );
    }
    if (!data.overview.owner) {
      throw new BadRequestException('Overview must include an owner');
    }
    if (
      !data.overview.businessDrivers ||
      data.overview.businessDrivers.length === 0
    ) {
      throw new BadRequestException(
        'Overview must include at least one business driver'
      );
    }
    if (
      !data.overview.strategicAlignment ||
      data.overview.strategicAlignment.length === 0
    ) {
      throw new BadRequestException(
        'Overview must include at least one strategic alignment'
      );
    }

    // Validate problem statement
    if (!data.problemStatement) {
      throw new BadRequestException('Problem statement section is required');
    }
    if (!data.problemStatement.need || data.problemStatement.need.length < 30) {
      throw new BadRequestException(
        'Problem statement need must be at least 30 characters'
      );
    }
    if (
      !data.problemStatement.challenge ||
      data.problemStatement.challenge.length < 30
    ) {
      throw new BadRequestException(
        'Problem statement challenge must be at least 30 characters'
      );
    }
    if (
      !data.problemStatement.decisionRequired ||
      data.problemStatement.decisionRequired.length < 10
    ) {
      throw new BadRequestException(
        'Decision required must be at least 10 characters'
      );
    }

    // Validate options (minimum 2)
    if (!data.options || data.options.length < 2) {
      throw new BadRequestException(
        'At least 2 alternative options are required'
      );
    }

    // Validate each option has required fields
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data.options.forEach((option: any, index: number) => {
      if (!option.name || option.name.length < 3) {
        throw new BadRequestException(
          `Option ${index + 1}: name is required (min 3 characters)`
        );
      }
      if (!option.overview || option.overview.length < 20) {
        throw new BadRequestException(
          `Option ${index + 1}: overview must be at least 20 characters`
        );
      }
      if (!option.keyBenefits || option.keyBenefits.length === 0) {
        throw new BadRequestException(
          `Option ${index + 1}: at least one key benefit is required`
        );
      }
      if (!option.keyRisks || option.keyRisks.length === 0) {
        throw new BadRequestException(
          `Option ${index + 1}: at least one key risk is required`
        );
      }
    });
  }

  async remove(id: string): Promise<void> {
    const adr = await this.findOne(id);

    // Validate that the ADR can be deleted
    // For example, prevent deletion of approved ADRs unless superseded
    if (adr.status === ADRStatus.APPROVED && !adr.supersededBy) {
      throw new BadRequestException(
        'Cannot delete an approved ADR unless it has been superseded. Update status first or mark as superseded.'
      );
    }

    await this.repository.remove(adr);
  }

  private extractSnippet(
    text: string,
    keyword: string,
    contextLength = 50
  ): string {
    const lowerText = text.toLowerCase();
    const lowerKeyword = keyword.toLowerCase();
    const index = lowerText.indexOf(lowerKeyword);

    if (index === -1) return text.substring(0, 100);

    const start = Math.max(0, index - contextLength);
    const end = Math.min(text.length, index + keyword.length + contextLength);

    let snippet = text.substring(start, end);
    if (start > 0) snippet = `...${snippet}`;
    if (end < text.length) snippet = `${snippet}...`;

    return snippet;
  }

  async publishToConfluence(id: string): Promise<PublishADRResult> {
    const adr = await this.findOne(id);
    return this.confluencePublisher.publishToConfluence(adr);
  }
}
