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
import { UpdateADROptionDto } from '../dto/update-adr-option.dto';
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

    // Validate dependencies (should only be added when ADR has reached a decision state)
    const status = dto.status || ADRStatus.DRAFT;
    this.validateDependencies(status, dto.relatedInformation?.dependencies);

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
      status,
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

    // Determine the final status for validation
    const finalStatus = dto.status || adr.status;

    // Validate dependencies (should only be added when ADR has reached a decision state)
    if (dto.relatedInformation?.dependencies) {
      this.validateDependencies(
        finalStatus,
        dto.relatedInformation.dependencies
      );
    }

    // Validate template compliance if relevant fields are updated
    if (
      dto.overview ||
      dto.problemStatement ||
      dto.options ||
      dto.evaluationCriteria
    ) {
      const updatedData = {
        overview: dto.overview || adr.overview,
        problemStatement: dto.problemStatement || adr.problemStatement,
        options: dto.options || adr.options,
        evaluationCriteria: dto.evaluationCriteria || adr.evaluationCriteria,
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

  /**
   * Update a single option within an ADR
   *
   * Supports partial updates - only provided fields are updated.
   * All other option attributes and other options remain unchanged.
   *
   * @param adrId - UUID of the ADR
   * @param optionIndex - 0-based index of the option to update
   * @param dto - Partial option data to update
   * @returns Updated ADR with modified option
   * @throws NotFoundException if ADR or option index not found
   * @throws BadRequestException if validation fails
   */
  async updateOption(
    adrId: string,
    optionIndex: number,
    dto: UpdateADROptionDto
  ): Promise<ArchitectureDecisionRecord> {
    // Find the ADR
    const adr = await this.findOne(adrId);

    // Validate option index exists
    if (optionIndex < 0 || optionIndex >= adr.options.length) {
      throw new NotFoundException(
        `Option at index ${optionIndex} not found in ADR ${adr.adrId} (only ${adr.options.length} options exist)`
      );
    }

    // Apply partial update to the specific option
    const currentOption = adr.options[optionIndex];
    const updatedOption = { ...currentOption, ...dto };

    // Validate the updated option meets template requirements
    // We validate the complete option after the update to ensure it's still valid
    this.validateOption(updatedOption, optionIndex);

    // Update the option in the array
    adr.options[optionIndex] = updatedOption;

    // Save and return the updated ADR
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

  /**
   * Validate that dependencies are only added to ADRs that have reached a decision state.
   *
   * Dependencies should only be captured when a decision has been made (approved, rejected, or superseded).
   * Draft and under_review ADRs should not have dependencies as they represent undecided architectural decisions.
   *
   * @param status - The ADR status
   * @param dependencies - The dependencies array (if any)
   * @throws BadRequestException if dependencies are present on a draft or under_review ADR
   */
  private validateDependencies(
    status: ADRStatus,
    dependencies?: Array<{
      dependency: string;
      details: string;
      status: string;
    }>
  ): void {
    // If no dependencies provided, validation passes
    if (!dependencies || dependencies.length === 0) {
      return;
    }

    // Decision states: approved, rejected, superseded
    const decisionStates = [
      ADRStatus.APPROVED,
      ADRStatus.REJECTED,
      ADRStatus.SUPERSEDED,
    ];

    // Check if status is a decision state
    if (!decisionStates.includes(status)) {
      throw new BadRequestException(
        `Dependencies can only be added to ADRs that have reached a decision state. ` +
          `Current status "${status}" does not allow dependencies. ` +
          `Dependencies can only be added when status is: ${decisionStates.join(
            ', '
          )}.`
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
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    evaluationCriteria?: any;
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

      // T023: Validate diagrams if present (max 4)
      // T060-T061: Enhanced validation with security and edge case handling
      if (option.diagrams) {
        if (!Array.isArray(option.diagrams)) {
          throw new BadRequestException(
            `Option ${index + 1}: diagrams must be an array`
          );
        }
        if (option.diagrams.length > 4) {
          throw new BadRequestException(
            `Option ${index + 1}: maximum of 4 diagrams allowed (found ${
              option.diagrams.length
            }). ` +
              `GUIDELINE: Use diagrams to show high-value insights, not every detail. Consider consolidating similar diagrams.`
          );
        }

        // Validate each diagram has required fields
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        option.diagrams.forEach((diagram: any, diagramIndex: number) => {
          const diagramLabel = `Option ${index + 1}, Diagram ${
            diagramIndex + 1
          }`;

          // Title validation
          if (!diagram.title) {
            throw new BadRequestException(
              `${diagramLabel}: title is required. Provide a concise, descriptive title (3-200 characters).`
            );
          }
          if (typeof diagram.title !== 'string') {
            throw new BadRequestException(
              `${diagramLabel}: title must be a string (received ${typeof diagram.title})`
            );
          }
          if (diagram.title.length < 3) {
            throw new BadRequestException(
              `${diagramLabel}: title too short (${diagram.title.length} characters). Minimum 3 characters required. Example: "System Context Diagram"`
            );
          }
          if (diagram.title.length > 200) {
            throw new BadRequestException(
              `${diagramLabel}: title too long (${diagram.title.length} characters). Maximum 200 characters. Keep it concise.`
            );
          }

          // Description validation
          if (!diagram.description) {
            throw new BadRequestException(
              `${diagramLabel}: description is required. Explain what the diagram shows and why it matters (10-2000 characters).`
            );
          }
          if (typeof diagram.description !== 'string') {
            throw new BadRequestException(
              `${diagramLabel}: description must be a string (received ${typeof diagram.description})`
            );
          }
          if (diagram.description.length < 10) {
            throw new BadRequestException(
              `${diagramLabel}: description too short (${diagram.description.length} characters). Minimum 10 characters. Explain the diagram's purpose and key insights.`
            );
          }
          if (diagram.description.length > 2000) {
            throw new BadRequestException(
              `${diagramLabel}: description too long (${diagram.description.length} characters). Maximum 2000 characters. Be concise.`
            );
          }

          // Diagram type validation
          if (!diagram.diagramType) {
            throw new BadRequestException(
              `${diagramLabel}: diagramType is required. Choose from: system_c4, container_c4, component_c4, sequence, workflow`
            );
          }
          const validDiagramTypes = [
            'system_c4',
            'container_c4',
            'component_c4',
            'sequence',
            'workflow',
          ];
          if (!validDiagramTypes.includes(diagram.diagramType)) {
            throw new BadRequestException(
              `${diagramLabel}: invalid diagramType "${
                diagram.diagramType
              }". Must be one of: ${validDiagramTypes.join(', ')}. ` +
                `Choose based on abstraction level: system_c4 (highest), container_c4 (services), component_c4 (internals), sequence (flows), workflow (processes).`
            );
          }

          // Mermaid syntax validation
          if (!diagram.mermaidSyntax) {
            throw new BadRequestException(
              `${diagramLabel}: mermaidSyntax is required. Provide valid Mermaid diagram code. Test at https://mermaid.live/`
            );
          }
          if (typeof diagram.mermaidSyntax !== 'string') {
            throw new BadRequestException(
              `${diagramLabel}: mermaidSyntax must be a string (received ${typeof diagram.mermaidSyntax})`
            );
          }
          if (diagram.mermaidSyntax.length === 0) {
            throw new BadRequestException(
              `${diagramLabel}: mermaidSyntax cannot be empty. Provide valid Mermaid code.`
            );
          }
          if (diagram.mermaidSyntax.length > 50000) {
            throw new BadRequestException(
              `${diagramLabel}: mermaidSyntax too large (${diagram.mermaidSyntax.length} characters). Maximum 50000 characters. ` +
                `Consider simplifying the diagram or splitting into multiple diagrams. Keep diagrams focused (10-15 nodes recommended).`
            );
          }

          // T060: Security validation - basic injection prevention
          // Note: Mermaid rendering happens in Confluence with proper sandboxing
          // We validate for common injection patterns but rely on Confluence security
          const dangerousPatterns = [
            /<script/i,
            /javascript:/i,
            /onerror=/i,
            /onclick=/i,
            /<iframe/i,
          ];
          for (const pattern of dangerousPatterns) {
            if (pattern.test(diagram.mermaidSyntax)) {
              throw new BadRequestException(
                `${diagramLabel}: mermaidSyntax contains potentially unsafe content. ` +
                  `Mermaid diagrams should contain only diagram syntax, not HTML or JavaScript. ` +
                  `Detected pattern: ${pattern.source}`
              );
            }
          }

          // Miro link validation (optional field)
          if (diagram.miroLink !== undefined && diagram.miroLink !== null) {
            if (typeof diagram.miroLink !== 'string') {
              throw new BadRequestException(
                `${diagramLabel}: miroLink must be a string (received ${typeof diagram.miroLink})`
              );
            }
            if (diagram.miroLink.length > 500) {
              throw new BadRequestException(
                `${diagramLabel}: miroLink too long (${diagram.miroLink.length} characters). Maximum 500 characters.`
              );
            }
            if (diagram.miroLink.length > 0) {
              try {
                const url = new URL(diagram.miroLink);
                // Validate it's HTTPS for security
                if (url.protocol !== 'https:') {
                  throw new BadRequestException(
                    `${diagramLabel}: miroLink must use HTTPS protocol (found ${url.protocol}). ` +
                      `Example: https://miro.com/app/board/o9J_system-architecture`
                  );
                }
                // Recommend Miro domain but don't enforce (allow flexibility)
                if (!url.hostname.includes('miro.com')) {
                  // Just a warning in the error message, but we'll allow it
                  // Users might use other collaboration tools
                }
              } catch (error) {
                throw new BadRequestException(
                  `${diagramLabel}: miroLink is not a valid URL. Must be a complete URL starting with https://. ` +
                    `Example: https://miro.com/app/board/o9J_system-architecture. Error: ${
                      error instanceof Error ? error.message : 'Invalid URL'
                    }`
                );
              }
            }
          }
        });
      }
    });

    // Validate evaluation criteria weights sum to 100%
    if (data.evaluationCriteria) {
      this.validateEvaluationCriteriaWeights(data.evaluationCriteria);
    }
  }

  private validateEvaluationCriteriaWeights(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    evaluationCriteria: any
  ): void {
    if (!evaluationCriteria || typeof evaluationCriteria !== 'object') {
      return;
    }

    const criteriaNames = Object.keys(evaluationCriteria);
    if (criteriaNames.length === 0) {
      return;
    }

    let totalWeight = 0;
    const weights: Array<{ name: string; weight: number }> = [];

    for (const criteriaName of criteriaNames) {
      const criteria = evaluationCriteria[criteriaName];

      // Skip legacy string format
      if (typeof criteria === 'string') {
        continue;
      }

      if (!criteria || typeof criteria !== 'object') {
        continue;
      }

      const { weight } = criteria;

      // Validate weight is a number
      if (typeof weight !== 'number') {
        throw new BadRequestException(
          `Evaluation criteria "${criteriaName}": weight must be a number (0-100 percentage). Received: ${typeof weight}`
        );
      }

      // Validate weight is within range
      if (weight < 0 || weight > 100) {
        throw new BadRequestException(
          `Evaluation criteria "${criteriaName}": weight must be between 0 and 100 (received ${weight})`
        );
      }

      weights.push({ name: criteriaName, weight });
      totalWeight += weight;
    }

    // If we have weights, validate count and sum
    if (weights.length > 0) {
      // Validate minimum and maximum criteria count
      if (weights.length < 4) {
        const weightsList = weights
          .map(w => `  • ${w.name}: ${w.weight}%`)
          .join('\n');
        throw new BadRequestException(
          `Evaluation criteria must have at least 4 criteria (currently ${weights.length}).\n\n` +
            `Current criteria:\n${weightsList}\n\n` +
            `Please add ${4 - weights.length} more evaluation ${
              4 - weights.length === 1 ? 'criterion' : 'criteria'
            } to provide comprehensive decision analysis.`
        );
      }

      if (weights.length > 6) {
        const weightsList = weights
          .map(w => `  • ${w.name}: ${w.weight}%`)
          .join('\n');
        throw new BadRequestException(
          `Evaluation criteria must have at most 6 criteria (currently ${weights.length}).\n\n` +
            `Current criteria:\n${weightsList}\n\n` +
            `Please remove ${weights.length - 6} ${
              weights.length - 6 === 1 ? 'criterion' : 'criteria'
            } or consolidate related criteria. Focus on the most critical decision factors.`
        );
      }

      // Allow small floating point tolerance (0.1%)
      const tolerance = 0.1;
      if (Math.abs(totalWeight - 100) > tolerance) {
        const weightsList = weights
          .map(w => `  • ${w.name}: ${w.weight}%`)
          .join('\n');
        throw new BadRequestException(
          `Evaluation criteria weights must sum to 100% (currently ${totalWeight.toFixed(
            1
          )}%).\n\n` +
            `Current weights:\n${weightsList}\n\n` +
            `Please adjust the weights so they total exactly 100%.`
        );
      }
    }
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

  /**
   * Validate a single option meets template requirements
   *
   * Extracted from validateTemplateCompliance for reuse in updateOption
   *
   * @param option - The option to validate
   * @param index - Index of the option (for error messages)
   * @throws BadRequestException if validation fails
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private validateOption(option: any, index: number): void {
    if (!option.name || option.name.length < 3) {
      throw new BadRequestException(
        `Option ${index}: name is required (min 3 characters)`
      );
    }
    if (!option.overview || option.overview.length < 20) {
      throw new BadRequestException(
        `Option ${index}: overview must be at least 20 characters`
      );
    }
    if (!option.keyBenefits || option.keyBenefits.length === 0) {
      throw new BadRequestException(
        `Option ${index}: at least one key benefit is required`
      );
    }
    if (!option.keyRisks || option.keyRisks.length === 0) {
      throw new BadRequestException(
        `Option ${index}: at least one key risk is required`
      );
    }

    // Validate diagrams if present (reuse existing logic)
    if (option.diagrams) {
      if (!Array.isArray(option.diagrams)) {
        throw new BadRequestException(
          `Option ${index}: diagrams must be an array`
        );
      }
      if (option.diagrams.length > 4) {
        throw new BadRequestException(
          `Option ${index}: maximum of 4 diagrams allowed (found ${option.diagrams.length}). ` +
            `GUIDELINE: Use diagrams to show high-value insights, not every detail.`
        );
      }

      // Validate each diagram
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      option.diagrams.forEach((diagram: any, diagramIndex: number) => {
        const diagramLabel = `Option ${index}, Diagram ${diagramIndex + 1}`;

        if (!diagram.title || diagram.title.length < 3) {
          throw new BadRequestException(
            `${diagramLabel}: title is required (min 3 characters)`
          );
        }
        if (!diagram.description || diagram.description.length < 10) {
          throw new BadRequestException(
            `${diagramLabel}: description is required (min 10 characters)`
          );
        }
        if (!diagram.diagramType) {
          throw new BadRequestException(
            `${diagramLabel}: diagramType is required`
          );
        }
        const validDiagramTypes = [
          'system_c4',
          'container_c4',
          'component_c4',
          'sequence',
          'workflow',
        ];
        if (!validDiagramTypes.includes(diagram.diagramType)) {
          throw new BadRequestException(
            `${diagramLabel}: invalid diagramType "${diagram.diagramType}". ` +
              `Must be one of: ${validDiagramTypes.join(', ')}`
          );
        }
        if (!diagram.mermaidSyntax) {
          throw new BadRequestException(
            `${diagramLabel}: mermaidSyntax is required`
          );
        }
      });
    }
  }
}
