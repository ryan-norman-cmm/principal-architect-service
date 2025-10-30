/**
 * ADR to ADF Mapper
 *
 * Transforms ADR entities into Atlassian Document Format for Confluence export.
 * Replaces Wiki Markup generation with modern ADF approach.
 */

import {
  ADRStatus,
  CriteriaRating,
  type ADRTemplateContext,
  type EvaluationCriteria,
} from '@product-initiatives-api/architecture-decision-records-models';
import type { ADFDoc } from '../adf/types';
import { ADFBuilder } from '../adf/adf.builder';
import { ADFValidator } from '../adf/adf.validator';

/**
 * Extended overview interface with optional fields
 */
interface ExtendedOverview {
  scope?: string;
  contributors?: string[];
  dueDate?: string | Date;
  approvalDate?: string | Date;
  [key: string]: unknown;
}

/**
 * Extended ARB review interface with optional fields
 */
interface ExtendedARBReview {
  receivedOn?: string;
  initialScreeningCompleted?: string;
  scheduledForReview?: string;
  recommendations?: string;
  nextSteps?: string;
  [key: string]: unknown;
}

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

    // Two-column layout: Metadata table (75%) and TOC (25%)
    builder.layoutSection(section => {
      // Left column: Metadata table (75% width)
      section.column(col => {
        this.addMetadataTableToBuilder(adr, col);
      }, 66.66);

      // Right column: Table of contents (25% width)
      section.column(col => {
        col.panel('info', p => {
          p.paragraph(b => b.bold('On This Page'));
        });
        col.tableOfContents();
      }, 33.33);
    });

    // Problem Statement section
    this.addProblemStatementSection(adr, builder);

    // Options Considered section
    this.addOptionsSection(adr, builder);

    // Evaluation Criteria section
    if (adr.evaluationCriteria) {
      this.addEvaluationCriteriaSection(adr, builder);
    }

    // Decision section
    if (adr.decisionOutcome) {
      this.addDecisionSection(adr, builder);
    }

    // Implementation Plan section (always render with placeholder if missing)
    this.addImplementationPlanSection(adr, builder);

    // ARB Review section (always render with placeholder if missing)
    this.addARBReviewSection(adr, builder);

    // Related Information section
    if (adr.relatedInformation) {
      this.addRelatedInformationSection(adr, builder);
    }

    // // Tags
    // if (adr.tags && adr.tags.length > 0) {
    //   this.addTagsSection(adr, builder);
    // }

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
   * Add comprehensive metadata table at the top (matches Wiki Markup structure)
   */
  private addMetadataTableToBuilder(
    adr: ADRTemplateContext,
    builder: ADFBuilder
  ): void {
    const getApprovalStatus = (status: string): string => {
      if (status === 'approved') return 'Yes';
      if (status === 'rejected') return 'No';
      return 'Pending';
    };

    builder.table(t => {
      // Title
      t.row(r => {
        r.header('Title', { colwidth: [75] });
        r.cell(adr.title);
      });

      // Overview/Description
      if (adr.overview.description) {
        t.row(r => {
          r.header('Overview', { colwidth: [75] });
          r.cell(adr.overview.description);
        });
      }

      // Business Drivers
      if (
        adr.overview.businessDrivers &&
        adr.overview.businessDrivers.length > 0
      ) {
        t.row(r => {
          r.header('Business Drivers', { colwidth: [75] });
          r.cell(adr.overview.businessDrivers.join(', '));
        });
      }

      // Strategic Alignment
      if (
        adr.overview.strategicAlignment &&
        adr.overview.strategicAlignment.length > 0
      ) {
        t.row(r => {
          r.header('Strategic Alignment', { colwidth: [75] });
          r.cell(adr.overview.strategicAlignment.join(', '));
        });
      }

      // Scope
      const extendedOverview = adr.overview as unknown as ExtendedOverview;
      if (extendedOverview.scope) {
        t.row(r => {
          r.header('Scope', { colwidth: [75] });
          r.cell(extendedOverview.scope || '');
        });
      }

      // Status
      t.row(r => {
        r.header('Status', { colwidth: [75] });
        r.cell(p => {
          const statusText = this.formatStatus(adr.status);
          const statusColor = this.getStatusColor(adr.status);
          const localId = `status-${Date.now()}-${Math.random()}`;
          p.getNodes().push({
            type: 'status',
            attrs: {
              text: statusText,
              color: statusColor,
              localId,
            },
          });
        });
      });

      // Owner
      if (adr.overview.owner) {
        t.row(r => {
          r.header('Owner', { colwidth: [75] });
          r.cell(adr.overview.owner);
        });
      }

      // Contributors
      if (
        extendedOverview.contributors &&
        extendedOverview.contributors.length > 0
      ) {
        t.row(r => {
          r.header('Contributors', { colwidth: [75] });
          r.cell(extendedOverview.contributors?.join(', ') || '');
        });
      }

      // Priority
      if (adr.overview.priority) {
        const { priority } = adr.overview;
        t.row(r => {
          r.header('Priority', { colwidth: [75] });
          r.cell(p => {
            const priorityColor = this.getPriorityColor(priority);
            const localId = `status-${Date.now()}-${Math.random()}`;
            p.getNodes().push({
              type: 'status',
              attrs: {
                text: priority,
                color: priorityColor,
                localId,
              },
            });
          });
        });
      }

      // Due Date
      if (extendedOverview.dueDate) {
        const { dueDate } = extendedOverview;
        t.row(r => {
          r.header('Due Date', { colwidth: [75] });
          r.cell(this.formatDate(new Date(dueDate)));
        });
      }

      // Approved
      t.row(r => {
        r.header('Approved', { colwidth: [75] });
        r.cell(p => {
          const approvalStatus = getApprovalStatus(adr.status);
          const approvalColor = this.getApprovalColor(approvalStatus);
          const localId = `status-${Date.now()}-${Math.random()}`;
          p.getNodes().push({
            type: 'status',
            attrs: {
              text: approvalStatus,
              color: approvalColor,
              localId,
            },
          });
        });
      });

      // Approval Date
      if (extendedOverview.approvalDate) {
        const { approvalDate } = extendedOverview;
        t.row(r => {
          r.header('Approval Date', { colwidth: [75] });
          r.cell(this.formatDate(new Date(approvalDate)));
        });
      }

      // Decision
      if (adr.decisionOutcome?.selectedOption) {
        const { selectedOption } = adr.decisionOutcome;
        t.row(r => {
          r.header('Decision', { colwidth: [75] });
          r.cell(selectedOption);
        });
      }
    });
  }

  /**
   * Add Problem Statement section (table-based format matching Wiki Markup)
   */
  private addProblemStatementSection(
    adr: ADRTemplateContext,
    builder: ADFBuilder
  ): void {
    builder.heading(2, 'Problem Statement');

    builder.table(t => {
      // Description row with Need, Challenge, Decision
      if (
        adr.problemStatement.need ||
        adr.problemStatement.challenge ||
        adr.problemStatement.decisionRequired
      ) {
        t.row(r => {
          r.header('Description', { background: '#FFCCCC', colwidth: [100] });
          r.cell(p => {
            let first = true;
            if (adr.problemStatement.need) {
              if (!first) p.text('\n\n');
              p.bold('Need:').text(` ${adr.problemStatement.need}`);
              first = false;
            }
            if (adr.problemStatement.challenge) {
              if (!first) p.text('\n\n');
              p.bold('Challenge:').text(` ${adr.problemStatement.challenge}`);
              first = false;
            }
            if (adr.problemStatement.decisionRequired) {
              if (!first) p.text('\n\n');
              p.bold('Decision:').text(
                ` ${adr.problemStatement.decisionRequired}`
              );
            }
          });
        });
      }

      // Success Criteria row
      if (adr.problemStatement.successCriteria) {
        const { userMetrics, technicalMetrics, businessMetrics } =
          adr.problemStatement.successCriteria;

        const hasMetrics =
          (Array.isArray(userMetrics) && userMetrics.length > 0) ||
          (Array.isArray(technicalMetrics) && technicalMetrics.length > 0) ||
          (Array.isArray(businessMetrics) && businessMetrics.length > 0);

        if (hasMetrics) {
          t.row(r => {
            r.header('Success Criteria', {
              background: '#FFCCCC',
              colwidth: [100],
            });
            r.cell(p => {
              let first = true;

              if (Array.isArray(userMetrics) && userMetrics.length > 0) {
                if (!first) p.text('\n\n');
                p.bold('User Metrics:').text('\n');
                p.text(userMetrics.map((m: string) => `• ${m}`).join('\n'));
                first = false;
              }

              if (
                Array.isArray(technicalMetrics) &&
                technicalMetrics.length > 0
              ) {
                if (!first) p.text('\n\n');
                p.bold('Technical Metrics:').text('\n');
                p.text(
                  technicalMetrics.map((m: string) => `• ${m}`).join('\n')
                );
                first = false;
              }

              if (
                Array.isArray(businessMetrics) &&
                businessMetrics.length > 0
              ) {
                if (!first) p.text('\n\n');
                p.bold('Business Metrics:').text('\n');
                p.text(businessMetrics.map((m: string) => `• ${m}`).join('\n'));
              }
            });
          });
        }
      }

      // Constraints row
      if (adr.problemStatement.constraints) {
        const { timeline, technical, policy } =
          adr.problemStatement.constraints;

        const hasConstraints =
          (Array.isArray(timeline) && timeline.length > 0) ||
          (Array.isArray(technical) && technical.length > 0) ||
          (Array.isArray(policy) && policy.length > 0);

        if (hasConstraints) {
          t.row(r => {
            r.header('Constraints', { background: '#FFCCCC', colwidth: [100] });
            r.cell(p => {
              let first = true;

              if (Array.isArray(timeline) && timeline.length > 0) {
                if (!first) p.text('\n\n');
                p.bold('Timeline:').text('\n');
                p.text(timeline.map((c: string) => `• ${c}`).join('\n'));
                first = false;
              }

              if (Array.isArray(technical) && technical.length > 0) {
                if (!first) p.text('\n\n');
                p.bold('Technical:').text('\n');
                p.text(technical.map((c: string) => `• ${c}`).join('\n'));
                first = false;
              }

              if (Array.isArray(policy) && policy.length > 0) {
                if (!first) p.text('\n\n');
                p.bold('Policy:').text('\n');
                p.text(policy.map((c: string) => `• ${c}`).join('\n'));
              }
            });
          });
        }
      }
    });
  }

  /**
   * Add Options Considered section (matches Wiki Markup structure)
   */
  private addOptionsSection(
    adr: ADRTemplateContext,
    builder: ADFBuilder
  ): void {
    builder.heading(2, 'Options Considered');

    adr.options.forEach(option => {
      // No "Option N:" prefix - just use the option name
      builder.heading(3, option.name);

      if (option.overview) {
        builder.paragraph(option.overview);
      }

      // Two-column layout: Benefits (left, 50%) | Risks (right, 50%)
      builder.layoutSection(section => {
        // Left column: Key Benefits in light green panel
        section.column(col => {
          if (option.keyBenefits && option.keyBenefits.length > 0) {
            col.panel('success', p => {
              p.paragraph(b => b.bold('Key Benefits'));
              p.bulletList(list => {
                option.keyBenefits.forEach(benefit => {
                  list.item(benefit);
                });
              });
            });
          }
        }, 50);

        // Right column: Key Risks in light red panel
        section.column(col => {
          if (option.keyRisks && option.keyRisks.length > 0) {
            col.panel('error', p => {
              p.paragraph(b => b.bold('Key Risks'));
              p.bulletList(list => {
                option.keyRisks.forEach(risk => {
                  list.item(risk);
                });
              });
            });
          }
        }, 50);
      });
    });
  }

  /**
   * Add Evaluation Criteria section (matches Wiki Markup structure)
   */
  private addEvaluationCriteriaSection(
    adr: ADRTemplateContext,
    builder: ADFBuilder
  ): void {
    builder.heading(2, 'Evaluation Criteria');

    if (!adr.evaluationCriteria) {
      return;
    }

    const criteria = adr.evaluationCriteria;
    const criteriaNames = Object.keys(criteria);

    if (criteriaNames.length === 0) {
      return;
    }

    // Get first non-string criteria to extract option names
    const firstCriteria = criteria[criteriaNames[0]];

    // Skip if using legacy string format
    if (typeof firstCriteria === 'string') {
      builder.paragraph('Legacy evaluation criteria format (migration needed)');
      return;
    }

    const optionNames = Object.keys(firstCriteria.options);

    builder.table(t => {
      // Header row: Criteria | Option 1 | Option 2 | ...
      t.row(r => {
        r.header('Criteria', { background: '#deebff' });
        r.header('Weight', { background: '#deebff' });
        optionNames.forEach(name => r.header(name, { background: '#deebff' }));
      });

      // Criteria rows
      criteriaNames.forEach(criteriaName => {
        const criteriaData = criteria[criteriaName];
        if (typeof criteriaData === 'string') {
          return; // Skip legacy format
        }

        const ec = criteriaData as EvaluationCriteria;
        t.row(r => {
          r.header(criteriaName, { background: '#deebff' });
          r.cell(ec.weight);
          optionNames.forEach(optionName => {
            const assessment = ec.options[optionName];
            if (assessment) {
              r.cell(
                `${this.getRatingIndicator(assessment.rating)} ${
                  assessment.assessment
                }`
              );
            } else {
              r.cell('N/A');
            }
          });
        });
      });
    });
  }

  /**
   * Add Decision section (table-based format matching Wiki Markup)
   */
  private addDecisionSection(
    adr: ADRTemplateContext,
    builder: ADFBuilder
  ): void {
    builder.heading(2, 'Decision');

    if (!adr.decisionOutcome) {
      return;
    }

    const outcome = adr.decisionOutcome;

    builder.table(t => {
      // Selected Option row
      t.row(r => {
        r.header('Selected Option', { background: '#e3fcef', colwidth: [100] });
        r.cell(outcome.selectedOption);
      });

      // Justification row - always render
      let justificationText = '';
      if (
        Array.isArray(outcome.justification) &&
        outcome.justification.length > 0
      ) {
        justificationText = outcome.justification
          .map((j: string) => `• ${j}`)
          .join('\n');
      }
      t.row(r => {
        r.header('Justification', { background: '#e3fcef', colwidth: [100] });
        r.cell(justificationText);
      });

      // Stakeholders row - always render
      t.row(r => {
        r.header('Stakeholders', { background: '#e3fcef', colwidth: [100] });
        r.cell(p => {
          if (outcome.stakeholders) {
            let first = true;

            if (
              Array.isArray(outcome.stakeholders.decisionMakers) &&
              outcome.stakeholders.decisionMakers.length > 0
            ) {
              if (!first) p.text('\n\n');
              p.bold('Decision Makers:').text('\n');
              p.text(
                outcome.stakeholders.decisionMakers
                  .map((dm: string) => `• ${dm}`)
                  .join('\n')
              );
              first = false;
            }

            if (
              Array.isArray(outcome.stakeholders.consulted) &&
              outcome.stakeholders.consulted.length > 0
            ) {
              if (!first) p.text('\n\n');
              p.bold('Consulted:').text('\n');
              p.text(
                outcome.stakeholders.consulted
                  .map((c: string) => `• ${c}`)
                  .join('\n')
              );
              first = false;
            }

            if (
              Array.isArray(outcome.stakeholders.informed) &&
              outcome.stakeholders.informed.length > 0
            ) {
              if (!first) p.text('\n\n');
              p.bold('Informed:').text('\n');
              p.text(
                outcome.stakeholders.informed
                  .map((i: string) => `• ${i}`)
                  .join('\n')
              );
            }
          }
        });
      });
    });
  }

  /**
   * Add Implementation Plan section (always render with placeholder if missing)
   */
  private addImplementationPlanSection(
    adr: ADRTemplateContext,
    builder: ADFBuilder
  ): void {
    builder.heading(2, 'Implementation Plan');

    const plan = adr.implementationPlan;
    if (!plan) {
      // Placeholder when no plan is defined (matches Wiki Markup)
      builder.paragraph(p => {
        p.text('Implementation plan to be defined', [
          { type: 'em' },
          { type: 'textColor', attrs: { color: '#707070' } },
        ]);
      });
      return;
    }

    if (Array.isArray(plan.keyMilestones) && plan.keyMilestones.length > 0) {
      const { keyMilestones } = plan;
      builder.heading(3, 'Key Milestones');
      builder.table(t => {
        t.row(r => {
          r.header('Milestone');
          r.header('Description');
          r.header('Target Date');
          r.header('Owner');
          r.header('Status');
        });

        keyMilestones.forEach(milestone => {
          t.row(r => {
            r.cell(milestone.milestone);
            r.cell(milestone.description || '');
            r.cell(
              milestone.targetDate
                ? this.formatDate(new Date(milestone.targetDate))
                : ''
            );
            r.cell(milestone.owner || '');
            r.cell(milestone.status || '');
          });
        });
      });
    } else {
      // Placeholder when no plan is defined (matches Wiki Markup)
      builder.paragraph(p => {
        p.text('Implementation plan to be defined', [
          { type: 'em' },
          { type: 'textColor', attrs: { color: '#707070' } },
        ]);
      });
      return;
    }

    if (
      Array.isArray(plan.responsibilities) &&
      plan.responsibilities.length > 0
    ) {
      const { responsibilities } = plan;
      builder.heading(3, 'Responsibilities');
      builder.table(t => {
        t.row(r => {
          r.header('Team');
          r.header('Responsibility');
          r.header('Primary Owner');
          r.header('Timeline');
        });

        responsibilities.forEach(resp => {
          let timeline = '';
          if (resp.startDate && resp.endDate) {
            const start = new Date(resp.startDate);
            const end = new Date(resp.endDate);
            timeline = `${this.formatDate(start)} - ${this.formatDate(end)}`;
          }

          t.row(r => {
            r.cell(resp.team);
            r.cell(resp.responsibility || '');
            r.cell(resp.primaryOwner || '');
            r.cell(timeline);
          });
        });
      });
    }
  }

  /**
   * Add ARB Review section (always render with placeholder if missing)
   */
  private addARBReviewSection(
    adr: ADRTemplateContext,
    builder: ADFBuilder
  ): void {
    builder.heading(2, 'ARB Review');

    const review = adr.arbReview;
    if (!review) {
      // Placeholder when no review is defined (matches Wiki Markup)
      builder.paragraph(p => {
        p.text('ARB review pending', [
          { type: 'em' },
          { type: 'textColor', attrs: { color: '#707070' } },
        ]);
      });
      return;
    }

    const extendedReview = review as unknown as ExtendedARBReview;

    if (extendedReview.receivedOn) {
      const { receivedOn } = extendedReview;
      builder.paragraph(p => {
        p.bold('Received On: ');
        p.text(this.formatDate(new Date(receivedOn)));
      });
    }

    if (extendedReview.initialScreeningCompleted) {
      const initialScreening = extendedReview.initialScreeningCompleted;
      builder.paragraph(p => {
        p.bold('Initial Screening Completed: ');
        p.text(this.formatDate(new Date(initialScreening)));
      });
    }

    if (extendedReview.scheduledForReview) {
      const { scheduledForReview } = extendedReview;
      builder.paragraph(p => {
        p.bold('Scheduled For Review: ');
        p.text(this.formatDate(new Date(scheduledForReview)));
      });
    }

    if (review.recommendations) {
      builder.paragraph(p => p.bold('Recommendations:'));
      builder.paragraph(review.recommendations);
    }

    if (review.nextSteps) {
      builder.paragraph(p => p.bold('Next Steps:'));
      builder.paragraph(review.nextSteps);
    }
  }

  /**
   * Add Related Information section (matches Wiki Markup structure)
   */
  private addRelatedInformationSection(
    adr: ADRTemplateContext,
    builder: ADFBuilder
  ): void {
    builder.heading(2, 'Related Information');

    if (!adr.relatedInformation) {
      return;
    }

    const info = adr.relatedInformation;

    // Dependencies first (matches Wiki Markup order)
    if (Array.isArray(info.dependencies) && info.dependencies.length > 0) {
      const { dependencies } = info;
      builder.heading(3, 'Dependencies');
      builder.table(t => {
        t.row(r => {
          r.header('Dependency');
          r.header('Details');
          r.header('Status');
        });

        dependencies.forEach(dep => {
          t.row(r => {
            r.cell(dep.dependency);
            r.cell(dep.details || '');
            r.cell(dep.status || '');
          });
        });
      });
    }

    // References second (matches Wiki Markup order)
    if (Array.isArray(info.references) && info.references.length > 0) {
      builder.heading(3, 'References');

      info.references.forEach(ref => {
        if (ref.link) {
          builder.paragraph(p => {
            p.link(ref.reference, ref.link);
            if (ref.type) {
              p.text(` (${ref.type})`);
            }
          });
        } else {
          builder.paragraph(p => {
            p.text(`• ${ref.reference}`);
            if (ref.type) {
              p.text(` (${ref.type})`);
            }
          });
        }
      });
    }
  }

  /**
   * Add Tags section (matches Wiki Markup structure)
   */
  private addTagsSection(adr: ADRTemplateContext, builder: ADFBuilder): void {
    builder.heading(2, 'Tags');
    builder.paragraph(adr.tags.join(', '));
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

  private getStatusColor(
    status: ADRStatus
  ): 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'neutral' {
    const colorMap: Record<
      ADRStatus,
      'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'neutral'
    > = {
      [ADRStatus.DRAFT]: 'neutral',
      [ADRStatus.UNDER_REVIEW]: 'yellow',
      [ADRStatus.APPROVED]: 'green',
      [ADRStatus.REJECTED]: 'red',
      [ADRStatus.SUPERSEDED]: 'purple',
    };
    return colorMap[status] || 'neutral';
  }

  private getPriorityColor(
    priority: string
  ): 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'neutral' {
    const lowerPriority = priority.toLowerCase();
    if (lowerPriority === 'critical' || lowerPriority === 'high') return 'red';
    if (lowerPriority === 'medium') return 'yellow';
    if (lowerPriority === 'low') return 'green';
    return 'neutral';
  }

  private getApprovalColor(
    approval: string
  ): 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'neutral' {
    if (approval === 'Yes') return 'green';
    if (approval === 'No') return 'red';
    return 'yellow'; // Pending
  }

  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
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
