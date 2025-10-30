/**
 * ADR to Wiki Markup Mapper
 *
 * Converts ADR template context to Confluence Wiki Markup format
 */

import type { ADRTemplateContext } from '@product-initiatives-api/architecture-decision-records-models';
import { WikiMarkupBuilder } from '../wiki-markup/wiki-markup.builder';
import { StatusColor, type TableCell } from '../wiki-markup/types';

export class ADRToWikiMarkupMapper {
  private builder: WikiMarkupBuilder;

  constructor() {
    this.builder = new WikiMarkupBuilder();
  }

  /**
   * Generate complete wiki markup for an ADR
   */
  mapToWikiMarkup(adr: ADRTemplateContext): string {
    this.validateADR(adr);
    this.builder.reset();

    // Table of contents
    this.builder.tableOfContents();

    // Comprehensive metadata table
    this.addMetadataTable(adr);

    // Problem Statement section
    this.addProblemStatementSection(adr);

    // Options Considered section
    this.addOptionsSection(adr);

    // Evaluation Criteria section
    if (adr.evaluationCriteria) {
      this.addEvaluationCriteriaSection(adr);
    }

    // Decision section
    if (adr.decisionOutcome) {
      this.addDecisionSection(adr);
    }

    // Implementation Plan section (always render with placeholder if missing)
    this.addImplementationPlanSection(adr);

    // ARB Review section (always render with placeholder if missing)
    this.addARBReviewSection(adr);

    // Related Information section
    if (adr.relatedInformation) {
      this.addRelatedInformationSection(adr);
    }

    // Tags
    if (adr.tags && adr.tags.length > 0) {
      this.addTagsSection(adr);
    }

    return this.builder.build();
  }

  /**
   * Generate title with ADR ID and title
   */
  generateTitle(adr: ADRTemplateContext): string {
    return `${adr.adrId}: ${adr.title}`;
  }

  /**
   * Validate required ADR fields
   */
  private validateADR(adr: ADRTemplateContext): void {
    if (!adr.adrId) {
      throw new Error('ADR ID is required');
    }
    if (!adr.title || adr.title.trim() === '') {
      throw new Error('ADR title is required');
    }
    if (!adr.status) {
      throw new Error('ADR status is required');
    }
  }

  /**
   * Add status badge based on ADR status
   */
  private addStatusBadge(adr: ADRTemplateContext): void {
    const statusMap: Record<string, { color: StatusColor; title: string }> = {
      draft: { color: StatusColor.YELLOW, title: 'Draft' },
      under_review: { color: StatusColor.BLUE, title: 'Under Review' },
      approved: { color: StatusColor.GREEN, title: 'Approved' },
      rejected: { color: StatusColor.RED, title: 'Rejected' },
      superseded: { color: StatusColor.GREY, title: 'Superseded' },
    };

    const status = statusMap[adr.status];
    if (status) {
      this.builder.status({
        title: status.title,
        color: status.color,
      });
    }
  }

  /**
   * Add comprehensive metadata table at the top
   */
  private addMetadataTable(adr: ADRTemplateContext): void {
    const getApprovalStatus = (status: string): string => {
      if (status === 'approved') return 'Yes';
      if (status === 'rejected') return 'No';
      return 'Pending';
    };

    this.builder.table(tb => {
      // Title
      tb.row([{ content: '*Title*', header: true }, { content: adr.title }]);

      // Overview
      if (adr.overview.description) {
        tb.row([
          { content: '*Overview*', header: true },
          { content: adr.overview.description },
        ]);
      }

      // Business Drivers
      if (
        adr.overview.businessDrivers &&
        adr.overview.businessDrivers.length > 0
      ) {
        tb.row([
          { content: '*Business Drivers*', header: true },
          { content: adr.overview.businessDrivers.join(', ') },
        ]);
      }

      // Strategic Alignment
      if (
        adr.overview.strategicAlignment &&
        adr.overview.strategicAlignment.length > 0
      ) {
        tb.row([
          { content: '*Strategic Alignment*', header: true },
          { content: adr.overview.strategicAlignment.join(', ') },
        ]);
      }

      // Scope
      if (adr.overview.scope) {
        tb.row([
          { content: '*Scope*', header: true },
          { content: adr.overview.scope },
        ]);
      }

      // Status
      tb.row([{ content: '*Status*', header: true }, { content: adr.status }]);

      // Owner
      if (adr.overview.owner) {
        tb.row([
          { content: '*Owner*', header: true },
          { content: adr.overview.owner },
        ]);
      }

      // Contributors
      if (adr.overview.contributors && adr.overview.contributors.length > 0) {
        tb.row([
          { content: '*Contributors*', header: true },
          { content: adr.overview.contributors.join(', ') },
        ]);
      }

      // Priority
      if (adr.overview.priority) {
        tb.row([
          { content: '*Priority*', header: true },
          { content: adr.overview.priority },
        ]);
      }

      // Due Date
      if (adr.overview.dueDate) {
        tb.row([
          { content: '*Due Date*', header: true },
          { content: this.formatDate(new Date(adr.overview.dueDate)) },
        ]);
      }

      // Approved
      tb.row([
        { content: '*Approved*', header: true },
        { content: getApprovalStatus(adr.status) },
      ]);

      // Approval Date
      if (adr.overview.approvalDate) {
        tb.row([
          { content: '*Approval Date*', header: true },
          { content: this.formatDate(new Date(adr.overview.approvalDate)) },
        ]);
      }

      // Decision
      if (adr.decisionOutcome?.selectedOption) {
        tb.row([
          { content: '*Decision*', header: true },
          { content: adr.decisionOutcome.selectedOption },
        ]);
      }
    });

    this.builder.paragraph('');
  }

  /**
   * Add Problem Statement section
   */
  private addProblemStatementSection(adr: ADRTemplateContext): void {
    this.builder.heading('Problem Statement', 2);

    this.builder.table(tb => {
      // Description row with Need, Challenge, Decision
      const descriptionParts: string[] = [];
      if (adr.problemStatement.need) {
        descriptionParts.push(`*Need:* ${adr.problemStatement.need}`);
      }
      if (adr.problemStatement.challenge) {
        descriptionParts.push(`*Challenge:* ${adr.problemStatement.challenge}`);
      }
      if (adr.problemStatement.decisionRequired) {
        descriptionParts.push(
          `*Decision:* ${adr.problemStatement.decisionRequired}`
        );
      }

      if (descriptionParts.length > 0) {
        tb.row([
          { content: '*Description*', header: true },
          { content: descriptionParts.join('\n') },
        ]);
      }

      // Success Criteria row
      if (adr.problemStatement.successCriteria) {
        const { userMetrics, technicalMetrics, businessMetrics } =
          adr.problemStatement.successCriteria;
        const criteriaParts: string[] = [];

        if (Array.isArray(userMetrics) && userMetrics.length > 0) {
          const metrics = userMetrics.map((m: string) => `* ${m}`).join('\n');
          criteriaParts.push(`*User Metrics:*\n${metrics}`);
        }

        if (Array.isArray(technicalMetrics) && technicalMetrics.length > 0) {
          const metrics = technicalMetrics
            .map((m: string) => `* ${m}`)
            .join('\n');
          criteriaParts.push(`*Technical Metrics:*\n${metrics}`);
        }

        if (Array.isArray(businessMetrics) && businessMetrics.length > 0) {
          const metrics = businessMetrics
            .map((m: string) => `* ${m}`)
            .join('\n');
          criteriaParts.push(`*Business Metrics:*\n${metrics}`);
        }

        if (criteriaParts.length > 0) {
          tb.row([
            { content: '*Success Criteria*', header: true },
            { content: criteriaParts.join('\n\n') },
          ]);
        }
      }

      // Constraints row
      if (adr.problemStatement.constraints) {
        const { timeline, technical, policy } =
          adr.problemStatement.constraints;
        const constraintsParts: string[] = [];

        if (Array.isArray(timeline) && timeline.length > 0) {
          const items = timeline.map((c: string) => `* ${c}`).join('\n');
          constraintsParts.push(`*Timeline:*\n${items}`);
        }

        if (Array.isArray(technical) && technical.length > 0) {
          const items = technical.map((c: string) => `* ${c}`).join('\n');
          constraintsParts.push(`*Technical:*\n${items}`);
        }

        if (Array.isArray(policy) && policy.length > 0) {
          const items = policy.map((c: string) => `* ${c}`).join('\n');
          constraintsParts.push(`*Policy:*\n${items}`);
        }

        if (constraintsParts.length > 0) {
          tb.row([
            { content: '*Constraints*', header: true },
            { content: constraintsParts.join('\n\n') },
          ]);
        }
      }
    });

    this.builder.paragraph('');
  }

  /**
   * Add Options Considered section
   */
  private addOptionsSection(adr: ADRTemplateContext): void {
    this.builder.heading('Options Considered', 2);

    adr.options.forEach(
      (option: {
        name: string;
        overview?: string;
        keyBenefits?: string[];
        keyRisks?: string[];
      }) => {
        this.builder.heading(`${option.name}`, 3);

        if (option.overview) {
          this.builder.paragraph(option.overview);
        }

        if (
          Array.isArray(option.keyBenefits) &&
          option.keyBenefits.length > 0
        ) {
          this.builder.text('*Key Benefits:*');
          this.builder.paragraph('');
          option.keyBenefits.forEach((benefit: string) => {
            const escapedBenefit = this.escapeWikiMarkup(benefit);
            this.builder.raw(`{color:green}✓{color} ${escapedBenefit}\n\n`);
          });
        }

        if (Array.isArray(option.keyRisks) && option.keyRisks.length > 0) {
          this.builder.text('*Key Risks:*');
          this.builder.paragraph('');
          option.keyRisks.forEach((risk: string) => {
            const escapedRisk = this.escapeWikiMarkup(risk);
            this.builder.raw(`{color:red}✗{color} ${escapedRisk}\n\n`);
          });
        }
      }
    );
  }

  /**
   * Add Evaluation Criteria section with comparison table
   */
  private addEvaluationCriteriaSection(adr: ADRTemplateContext): void {
    this.builder.heading('Evaluation Criteria', 2);

    const criteria = adr.evaluationCriteria;
    if (!criteria) return;

    const criteriaNames = Object.keys(criteria);

    if (criteriaNames.length === 0) {
      return;
    }

    // Get first non-string criteria to extract option names
    const firstCriteria = criteria[criteriaNames[0]];

    // Skip if using legacy string format
    if (typeof firstCriteria === 'string') {
      this.builder.paragraph(
        'Legacy evaluation criteria format (migration needed)'
      );
      return;
    }

    const optionNames = Object.keys(firstCriteria.options);

    // Build table headers: Criteria | Option 1 | Option 2 | ...
    const headers = ['Criteria', ...optionNames];

    // Build table
    this.builder.table(tb => {
      tb.headers(headers);

      // Add row for each criteria
      criteriaNames.forEach((criteriaName: string) => {
        const criteriaData = criteria[criteriaName];

        // Skip legacy string format
        if (typeof criteriaData === 'string') {
          return;
        }

        const row: TableCell[] = [{ content: criteriaName }];

        // Add rating emoji and assessment text for each option
        optionNames.forEach((optionName: string) => {
          const assessmentData = criteriaData.options[optionName];
          const emoji = this.getRatingEmoji(assessmentData.rating);
          const text = assessmentData.assessment || '';
          const cellContent = text ? `${emoji} ${text}` : emoji;
          row.push({ content: cellContent });
        });

        tb.row(row);
      });
    });
  }

  /**
   * Convert rating to emoji
   */
  private getRatingEmoji(rating: string): string {
    const emojiMap: Record<string, string> = {
      good: '🟢',
      okay: '🟡',
      bad: '🔴',
      evaluate: '⚠️',
    };
    return emojiMap[rating] || '⚠️';
  }

  /**
   * Add Decision section
   */
  private addDecisionSection(adr: ADRTemplateContext): void {
    this.builder.heading('Decision', 2);

    const outcome = adr.decisionOutcome;
    if (!outcome) return;

    this.builder.table(tb => {
      // Selected Option row
      tb.row([
        { content: '*Selected Option*', header: true },
        { content: outcome.selectedOption },
      ]);

      // Justification row - always render
      let justificationText = '';
      if (
        Array.isArray(outcome.justification) &&
        outcome.justification.length > 0
      ) {
        justificationText = outcome.justification
          .map((j: string) => `* ${j}`)
          .join('\n');
      }
      tb.row([
        { content: '*Justification*', header: true },
        { content: justificationText },
      ]);

      // Stakeholders row - always render
      const stakeholdersParts: string[] = [];

      if (outcome.stakeholders) {
        if (
          Array.isArray(outcome.stakeholders.decisionMakers) &&
          outcome.stakeholders.decisionMakers.length > 0
        ) {
          const items = outcome.stakeholders.decisionMakers
            .map((dm: string) => `* ${dm}`)
            .join('\n');
          stakeholdersParts.push(`*Decision Makers:*\n${items}`);
        }

        if (
          Array.isArray(outcome.stakeholders.consulted) &&
          outcome.stakeholders.consulted.length > 0
        ) {
          const items = outcome.stakeholders.consulted
            .map((c: string) => `* ${c}`)
            .join('\n');
          stakeholdersParts.push(`*Consulted:*\n${items}`);
        }

        if (
          Array.isArray(outcome.stakeholders.informed) &&
          outcome.stakeholders.informed.length > 0
        ) {
          const items = outcome.stakeholders.informed
            .map((i: string) => `* ${i}`)
            .join('\n');
          stakeholdersParts.push(`*Informed:*\n${items}`);
        }
      }

      tb.row([
        { content: '*Stakeholders*', header: true },
        { content: stakeholdersParts.join('\n\n') },
      ]);
    });

    this.builder.paragraph('');
  }

  /**
   * Add Implementation Plan section
   */
  private addImplementationPlanSection(adr: ADRTemplateContext): void {
    this.builder.heading('Implementation Plan', 2);

    const plan = adr.implementationPlan;
    if (!plan) {
      this.builder.raw(
        '{color:#707070}_Implementation plan to be defined_{color}\n\n'
      );
      return;
    }

    if (Array.isArray(plan.keyMilestones) && plan.keyMilestones.length > 0) {
      this.builder.heading('Key Milestones', 3);

      const { keyMilestones } = plan;
      this.builder.table(tb => {
        tb.headers([
          'Milestone',
          'Description',
          'Target Date',
          'Owner',
          'Status',
        ]);

        keyMilestones.forEach(
          (milestone: {
            milestone: string;
            description?: string;
            targetDate?: string;
            owner?: string;
            status?: string;
          }) => {
            tb.row([
              { content: milestone.milestone },
              { content: milestone.description || '' },
              {
                content: milestone.targetDate
                  ? this.formatDate(new Date(milestone.targetDate))
                  : '',
              },
              { content: milestone.owner || '' },
              { content: milestone.status || '' },
            ]);
          }
        );
      });

      this.builder.paragraph('');
    } else {
      this.builder.raw(
        '{color:#707070}_Implementation plan to be defined_{color}\n\n'
      );
      return;
    }

    if (
      Array.isArray(plan.responsibilities) &&
      plan.responsibilities.length > 0
    ) {
      this.builder.heading('Responsibilities', 3);

      const { responsibilities } = plan;
      this.builder.table(tb => {
        tb.headers(['Team', 'Responsibility', 'Primary Owner', 'Timeline']);

        responsibilities.forEach(
          (resp: {
            team: string;
            responsibility?: string;
            primaryOwner?: string;
            startDate?: string;
            endDate?: string;
          }) => {
            let timeline = '';
            if (resp.startDate && resp.endDate) {
              const start = new Date(resp.startDate);
              const end = new Date(resp.endDate);
              timeline = `${this.formatDate(start)} - ${this.formatDate(end)}`;
            }

            tb.row([
              { content: resp.team },
              { content: resp.responsibility || '' },
              { content: resp.primaryOwner || '' },
              { content: timeline },
            ]);
          }
        );
      });

      this.builder.paragraph('');
    }
  }

  /**
   * Add ARB Review section
   */
  private addARBReviewSection(adr: ADRTemplateContext): void {
    this.builder.heading('ARB Review', 2);

    const review = adr.arbReview;
    if (!review) {
      this.builder.raw('{color:#707070}_ARB review pending_{color}\n\n');
      return;
    }

    if (review.receivedOn) {
      this.builder.text(
        `*Received On:* ${this.formatDate(new Date(review.receivedOn))}`
      );
      this.builder.paragraph('');
    }

    if (review.initialScreeningCompleted) {
      this.builder.text(
        `*Initial Screening Completed:* ${this.formatDate(
          new Date(review.initialScreeningCompleted)
        )}`
      );
      this.builder.paragraph('');
    }

    if (review.scheduledForReview) {
      this.builder.text(
        `*Scheduled For Review:* ${this.formatDate(
          new Date(review.scheduledForReview)
        )}`
      );
      this.builder.paragraph('');
    }

    if (review.recommendations) {
      this.builder.text('*Recommendations:*');
      this.builder.paragraph('');
      this.builder.paragraph(review.recommendations);
    }

    if (review.nextSteps) {
      this.builder.text('*Next Steps:*');
      this.builder.paragraph('');
      this.builder.paragraph(review.nextSteps);
    }
  }

  /**
   * Add Related Information section
   */
  private addRelatedInformationSection(adr: ADRTemplateContext): void {
    this.builder.heading('Related Information', 2);

    const info = adr.relatedInformation;
    if (!info) return;

    if (Array.isArray(info.dependencies) && info.dependencies.length > 0) {
      this.builder.heading('Dependencies', 3);

      const { dependencies } = info;
      this.builder.table(tb => {
        tb.headers(['Dependency', 'Details', 'Status']);

        dependencies.forEach(
          (dep: { dependency: string; details?: string; status?: string }) => {
            tb.row([
              { content: dep.dependency },
              { content: dep.details || '' },
              { content: dep.status || '' },
            ]);
          }
        );
      });

      this.builder.paragraph('');
    }

    if (Array.isArray(info.references) && info.references.length > 0) {
      this.builder.heading('References', 3);

      info.references.forEach(
        (ref: { reference: string; link?: string; type?: string }) => {
          if (ref.link) {
            this.builder.link({ text: ref.reference, url: ref.link });
            if (ref.type) {
              this.builder.text(` (${ref.type})`);
            }
            this.builder.paragraph('');
          } else {
            this.builder.text(`* ${ref.reference}`);
            if (ref.type) {
              this.builder.text(` (${ref.type})`);
            }
            this.builder.paragraph('');
          }
        }
      );
    }
  }

  /**
   * Add Tags section
   */
  private addTagsSection(adr: ADRTemplateContext): void {
    this.builder.heading('Tags', 2);
    this.builder.text(adr.tags.join(', '));
    this.builder.paragraph('');
  }

  /**
   * Format a date as YYYY-MM-DD string
   */
  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  /**
   * Escape special Wiki markup characters
   */
  private escapeWikiMarkup(text: string): string {
    return text
      .replace(/\{/g, '\\{')
      .replace(/\}/g, '\\}')
      .replace(/\|/g, '\\|');
  }
}
