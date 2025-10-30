/**
 * ADR to ADF Mapper
 *
 * Transforms ADR entities into Atlassian Document Format for Confluence export.
 * Replaces Wiki Markup generation with modern ADF approach.
 */

import type {
  ADRTemplateContext,
  EvaluationCriteria,
} from '@product-initiatives-api/architecture-decision-records-models';
import {
  ADRStatus,
  ADROption,
  EvaluationCriteriaMap,
  CriteriaRating,
} from '@product-initiatives-api/architecture-decision-records-models';
import type { ADFDoc } from '../adf/types';
import { ADFBuilder } from '../adf/adf.builder';
import { ADFValidator } from '../adf/adf.validator';

/**
 * Maps ADR entities to ADF format
 */
export class ADRToADFMapper {
  private validator = new ADFValidator();

  /**
   * Map ADR to ADF document
   */
  mapToADF(adr: ADRTemplateContext): ADFDoc {
    const builder = new ADFBuilder();

    this.addTitle(builder, adr);
    this.addMetadata(builder, adr);
    this.addOverview(builder, adr);
    this.addProblemStatement(builder, adr);
    this.addOptions(builder, adr);
    if (adr.evaluationCriteria) {
      this.addEvaluationCriteria(builder, adr);
    }
    if (adr.decisionOutcome) {
      this.addDecisionOutcome(builder, adr);
    }
    if (adr.implementationPlan) {
      this.addImplementationPlan(builder, adr);
    }
    if (adr.arbReview) {
      this.addARBReview(builder, adr);
    }
    if (adr.relatedInformation) {
      this.addRelatedInformation(builder, adr);
    }

    const doc = builder.build();

    // Validate before returning
    const result = this.validator.validate(doc);
    if (!result.valid) {
      throw new Error(
        `Generated ADF is invalid: ${result.errors
          .map(e => `${e.path}: ${e.message}`)
          .join(', ')}`
      );
    }

    return doc;
  }

  /**
   * Add title heading
   */
  private addTitle(builder: ADFBuilder, adr: ADRTemplateContext): void {
    builder.heading(1, `${adr.adrId}: ${adr.title}`);
    builder.paragraph(); // Empty paragraph for spacing
  }

  /**
   * Add metadata table
   */
  private addMetadata(builder: ADFBuilder, adr: ADRTemplateContext): void {
    builder.table(t => {
      t.row(r => {
        r.header('Status');
        r.cell(this.formatStatus(adr.status));
      });
      t.row(r => {
        r.header('Decision Date');
        r.cell(
          adr.decisionDate ? this.formatDate(adr.decisionDate) : 'Pending'
        );
      });
      t.row(r => {
        r.header('Priority');
        r.cell(adr.overview.priority);
      });
      t.row(r => {
        r.header('Owner');
        r.cell(adr.overview.owner);
      });
      if (adr.tags.length > 0) {
        t.row(r => {
          r.header('Tags');
          r.cell(adr.tags.join(', '));
        });
      }
      if (adr.supersededBy) {
        t.row(r => {
          r.header('Superseded By');
          r.cell(adr.supersededBy!);
        });
      }
    });
    builder.paragraph(); // Spacing
  }

  /**
   * Add overview section
   */
  private addOverview(builder: ADFBuilder, adr: ADRTemplateContext): void {
    builder.heading(2, 'Overview');
    builder.panel('info', b => {
      b.paragraph(adr.overview.description);
      if (adr.overview.businessDrivers.length > 0) {
        b.paragraph(p => p.bold('Business Drivers:'));
        b.bulletList(l => {
          adr.overview.businessDrivers.forEach(driver => l.item(driver));
        });
      }
      if (adr.overview.strategicAlignment.length > 0) {
        b.paragraph(p => p.bold('Strategic Alignment:'));
        b.bulletList(l => {
          adr.overview.strategicAlignment.forEach(item => l.item(item));
        });
      }
    });
    builder.paragraph();
  }

  /**
   * Add problem statement section
   */
  private addProblemStatement(
    builder: ADFBuilder,
    adr: ADRTemplateContext
  ): void {
    builder.heading(2, 'Problem Statement');

    builder.heading(3, 'Need');
    builder.paragraph(adr.problemStatement.need);

    builder.heading(3, 'Challenge');
    builder.paragraph(adr.problemStatement.challenge);

    builder.heading(3, 'Decision Required');
    builder.paragraph(adr.problemStatement.decisionRequired);

    if (this.hasSuccessCriteria(adr.problemStatement.successCriteria)) {
      builder.heading(3, 'Success Criteria');
      const { userMetrics, technicalMetrics, businessMetrics } =
        adr.problemStatement.successCriteria;

      if (userMetrics?.length) {
        builder.paragraph(p => p.bold('User Metrics:'));
        builder.bulletList(l => userMetrics.forEach(m => l.item(m)));
      }
      if (technicalMetrics?.length) {
        builder.paragraph(p => p.bold('Technical Metrics:'));
        builder.bulletList(l => technicalMetrics.forEach(m => l.item(m)));
      }
      if (businessMetrics?.length) {
        builder.paragraph(p => p.bold('Business Metrics:'));
        builder.bulletList(l => businessMetrics.forEach(m => l.item(m)));
      }
    }

    if (this.hasConstraints(adr.problemStatement.constraints)) {
      builder.heading(3, 'Constraints');
      const { timeline, technical, policy } = adr.problemStatement.constraints;

      if (timeline?.length) {
        builder.paragraph(p => p.bold('Timeline:'));
        builder.bulletList(l => timeline.forEach(t => l.item(t)));
      }
      if (technical?.length) {
        builder.paragraph(p => p.bold('Technical:'));
        builder.bulletList(l => technical.forEach(t => l.item(t)));
      }
      if (policy?.length) {
        builder.paragraph(p => p.bold('Policy:'));
        builder.bulletList(l => policy.forEach(p => l.item(p)));
      }
    }

    builder.paragraph();
  }

  /**
   * Add options section
   */
  private addOptions(builder: ADFBuilder, adr: ADRTemplateContext): void {
    builder.heading(2, 'Options Considered');

    adr.options.forEach((option, index) => {
      builder.heading(3, `Option ${index + 1}: ${option.name}`);
      builder.paragraph(option.overview);

      if (option.keyBenefits.length > 0) {
        builder.paragraph(p => {
          p.text('✅ ');
          p.bold('Key Benefits');
        });
        builder.bulletList(l => {
          option.keyBenefits.forEach(benefit => l.item(benefit));
        });
      }

      if (option.keyRisks.length > 0) {
        builder.paragraph(p => {
          p.text('⚠️ ');
          p.bold('Key Risks');
        });
        builder.bulletList(l => {
          option.keyRisks.forEach(risk => l.item(risk));
        });
      }

      if (option.architectureDiagram) {
        builder.paragraph(p => {
          p.bold('Architecture Diagram: ');
          p.link('View Diagram', option.architectureDiagram!);
        });
      }
    });

    builder.paragraph();
  }

  /**
   * Add evaluation criteria section
   */
  private addEvaluationCriteria(
    builder: ADFBuilder,
    adr: ADRTemplateContext
  ): void {
    builder.heading(2, 'Evaluation Criteria');

    const criteria = adr.evaluationCriteria!;
    const optionNames = adr.options.map(o => o.name);

    builder.table(t => {
      // Header row
      t.row(r => {
        r.header('Criteria (Weight)');
        optionNames.forEach(name => r.header(name));
      });

      // Criteria rows
      Object.entries(criteria).forEach(([criteriaName, criteriaData]) => {
        if (typeof criteriaData === 'string') {
          // Legacy format - skip or handle differently
          return;
        }

        const ec = criteriaData as EvaluationCriteria;
        t.row(r => {
          r.cell(`${criteriaName} (${ec.weight})`);
          optionNames.forEach(optionName => {
            const assessment = ec.options[optionName];
            if (assessment) {
              const color = this.getRatingColor(assessment.rating);
              r.cell(
                `${this.getRatingIndicator(assessment.rating)} ${
                  assessment.assessment
                }`,
                color
              );
            } else {
              r.cell('N/A');
            }
          });
        });
      });
    });

    builder.paragraph();
  }

  /**
   * Add decision outcome section
   */
  private addDecisionOutcome(
    builder: ADFBuilder,
    adr: ADRTemplateContext
  ): void {
    builder.heading(2, 'Decision Outcome');

    const decision = adr.decisionOutcome!;
    builder.panel('success', b => {
      b.paragraph(p => {
        p.bold('Selected Option: ');
        p.text(decision.selectedOption);
      });

      if (decision.justification.length > 0) {
        b.paragraph(p => p.bold('Justification:'));
        b.bulletList(l => {
          decision.justification.forEach(reason => l.item(reason));
        });
      }

      if (decision.stakeholders.decisionMakers?.length) {
        b.paragraph(p => {
          p.bold('Decision Makers: ');
          p.text(decision.stakeholders.decisionMakers!.join(', '));
        });
      }
      if (decision.stakeholders.consulted?.length) {
        b.paragraph(p => {
          p.bold('Consulted: ');
          p.text(decision.stakeholders.consulted!.join(', '));
        });
      }
    });

    builder.paragraph();
  }

  /**
   * Add implementation plan section
   */
  private addImplementationPlan(
    builder: ADFBuilder,
    adr: ADRTemplateContext
  ): void {
    builder.heading(2, 'Implementation Plan');

    const plan = adr.implementationPlan!;

    if (plan.keyMilestones?.length) {
      builder.heading(3, 'Key Milestones');
      builder.table(t => {
        t.row(r => {
          r.header('Milestone');
          r.header('Description');
          r.header('Target Date');
          r.header('Owner');
          r.header('Status');
        });

        plan.keyMilestones!.forEach(milestone => {
          t.row(r => {
            r.cell(milestone.milestone);
            r.cell(milestone.description);
            r.cell(milestone.targetDate);
            r.cell(milestone.owner);
            r.cell(milestone.status);
          });
        });
      });
    }

    if (plan.responsibilities?.length) {
      builder.heading(3, 'Responsibilities');
      builder.table(t => {
        t.row(r => {
          r.header('Team');
          r.header('Responsibility');
          r.header('Primary Owner');
        });

        plan.responsibilities!.forEach(resp => {
          t.row(r => {
            r.cell(resp.team);
            r.cell(resp.responsibility);
            r.cell(resp.primaryOwner);
          });
        });
      });
    }

    builder.paragraph();
  }

  /**
   * Add ARB review section
   */
  private addARBReview(builder: ADFBuilder, adr: ADRTemplateContext): void {
    builder.heading(2, 'Architecture Review Board (ARB) Review');

    const review = adr.arbReview!;
    builder.panel('note', b => {
      if (review.receivedOn) {
        b.paragraph(p => {
          p.bold('Received On: ');
          p.text(review.receivedOn!);
        });
      }
      if (review.scheduledForReview) {
        b.paragraph(p => {
          p.bold('Scheduled For Review: ');
          p.text(review.scheduledForReview!);
        });
      }
      if (review.recommendations) {
        b.paragraph(p => p.bold('Recommendations:'));
        b.paragraph(review.recommendations);
      }
      if (review.nextSteps) {
        b.paragraph(p => p.bold('Next Steps:'));
        b.paragraph(review.nextSteps);
      }
    });

    builder.paragraph();
  }

  /**
   * Add related information section
   */
  private addRelatedInformation(
    builder: ADFBuilder,
    adr: ADRTemplateContext
  ): void {
    builder.heading(2, 'Related Information');

    const info = adr.relatedInformation!;

    if (info.references?.length) {
      builder.heading(3, 'References');
      builder.bulletList(l => {
        info.references!.forEach(ref => {
          l.item(b => {
            b.paragraph(p => {
              p.bold(`[${ref.type}] `);
              p.link(ref.reference, ref.link);
            });
          });
        });
      });
    }

    if (info.dependencies?.length) {
      builder.heading(3, 'Dependencies');
      builder.table(t => {
        t.row(r => {
          r.header('Dependency');
          r.header('Details');
          r.header('Status');
        });

        info.dependencies!.forEach(dep => {
          t.row(r => {
            r.cell(dep.dependency);
            r.cell(dep.details);
            r.cell(dep.status);
          });
        });
      });
    }
  }

  // Helper methods

  private formatStatus(status: ADRStatus): string {
    const statusMap: Record<ADRStatus, string> = {
      [ADRStatus.DRAFT]: 'Draft',
      [ADRStatus.UNDER_REVIEW]: 'Under Review',
      [ADRStatus.APPROVED]: 'Approved',
      [ADRStatus.REJECTED]: 'Rejected',
      [ADRStatus.SUPERSEDED]: 'Superseded',
    };
    return statusMap[status] || status;
  }

  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  private hasSuccessCriteria(criteria: any): boolean {
    return !!(
      criteria.userMetrics?.length ||
      criteria.technicalMetrics?.length ||
      criteria.businessMetrics?.length
    );
  }

  private hasConstraints(constraints: any): boolean {
    return !!(
      constraints.timeline?.length ||
      constraints.technical?.length ||
      constraints.policy?.length
    );
  }

  private getRatingIndicator(rating: CriteriaRating): string {
    const indicators: Record<CriteriaRating, string> = {
      [CriteriaRating.GOOD]: '🟢',
      [CriteriaRating.OKAY]: '🟡',
      [CriteriaRating.BAD]: '🔴',
      [CriteriaRating.EVALUATE]: '⚪',
    };
    return indicators[rating] || '⚪';
  }

  private getRatingColor(rating: CriteriaRating): string {
    const colors: Record<CriteriaRating, string> = {
      [CriteriaRating.GOOD]: '#e3fcef',
      [CriteriaRating.OKAY]: '#fffae6',
      [CriteriaRating.BAD]: '#ffebe6',
      [CriteriaRating.EVALUATE]: '#f4f5f7',
    };
    return colors[rating] || '#f4f5f7';
  }
}
