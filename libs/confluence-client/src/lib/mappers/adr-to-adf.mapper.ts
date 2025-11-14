/**
 * ADR to ADF Mapper
 *
 * Transforms ADR entities into Atlassian Document Format for Confluence export.
 * Replaces Wiki Markup generation with modern ADF approach.
 */

import crypto from 'crypto';
import {
  ADRStatus,
  DependencyStatus,
  type ADROption,
  type ADROptionDiagram,
  type ADRTemplateContext,
  type EvaluationCriteria,
  type CodeExampleContent,
  type CodeExampleGroup,
  type ADRDependency,
} from '@product-initiatives-api/architecture-decision-records-models';
import { ADFBuilder } from '../adf/adf.builder';
import { ADFValidator } from '../adf/adf.validator';
import type { ADFDoc, ADFStatus, InlineNode } from '../adf/types';
import type { UserResolutionService } from '../services/user-resolution.service';
import { TextWithMentionsParser } from '../parsers/text-with-mentions.parser';

/**
 * Map dependency statuses to Confluence status lozenge colors
 */
const DEPENDENCY_STATUS_COLORS: Record<
  DependencyStatus,
  'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'neutral'
> = {
  [DependencyStatus.PENDING]: 'neutral',
  [DependencyStatus.IN_PROGRESS]: 'blue',
  [DependencyStatus.RESOLVED]: 'green',
  [DependencyStatus.BLOCKED]: 'red',
  [DependencyStatus.DEFERRED]: 'yellow',
};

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
  private parser = new TextWithMentionsParser();

  constructor(private userResolution: UserResolutionService) {}

  /**
   * Map ADR to ADF document
   */
  async mapToADF(adr: ADRTemplateContext): Promise<ADFDoc> {
    const builder = new ADFBuilder();

    // Extract and resolve mentions from owner field
    const ownerNodes = await this.resolveOwnerMentions(adr.overview.owner);

    // Two-column layout: Page properties in left column (66.66%), TOC in right column (33.33%)
    builder.layoutSection(section => {
      // Left column: Page properties (66.66% width)
      section.column(col => {
        col.pageProperties({
          Title: adr.title,
          Overview: adr.overview.description || null,
          Status: this.createStatusLabel(adr.status),
          Owner: ownerNodes,
          Priority: this.createPriorityLabel(adr.overview.priority) || null,
          Approved: this.createApprovalLabel(adr.status),
          Decision: adr.decisionOutcome?.selectedOption || null,
        });
      }, 66.66);

      // Right column: Decision component (if approved) + Table of contents (33.33% width)
      section.column(col => {
        // Add decision component if ADR is approved and has a selected option
        if (
          adr.status === ADRStatus.APPROVED &&
          adr.decisionOutcome?.selectedOption
        ) {
          // Remove "Option N:" prefix for better context in decision tables
          const cleanDecision = this.removeOptionPrefix(
            adr.decisionOutcome.selectedOption
          );
          col.decision(cleanDecision, 'DECIDED');
        }

        col.panel('info', p => {
          p.paragraph(b => b.bold('On This Page'));
        });
        col.tableOfContents();
      }, 33.33);
    });

    // Problem Statement section
    this.buildProblemStatementSection(adr, builder);

    // Options Considered section
    this.buildOptionsSection(adr, builder);

    // Evaluation Criteria section
    if (adr.evaluationCriteria) {
      this.buildEvaluationCriteriaSection(adr, builder);
    }

    // Decision section (always render, even if no decision outcome yet)
    await this.buildDecisionSection(adr, builder);

    // Implementation Plan section (always render with placeholder if missing)
    this.buildImplementationPlanSection(adr, builder);

    // Related Information section
    if (adr.relatedInformation) {
      this.buildRelatedInformationSection(adr, builder);
    }

    // ARB Review section (always render as table with light green background)
    this.buildARBReviewSection(adr, builder);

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

    builder.table(
      t => {
        // Title
        t.row(r => {
          r.header('Title', { colwidth: [50] });
          r.cell(adr.title, { colwidth: [0] });
        });

        // Overview/Description
        if (adr.overview.description) {
          t.row(r => {
            r.header('Overview', { colwidth: [50] });
            r.cell(adr.overview.description, { colwidth: [0] });
          });
        }

        // Business Drivers
        if (
          adr.overview.businessDrivers &&
          adr.overview.businessDrivers.length > 0
        ) {
          t.row(r => {
            r.header('Business Drivers', { colwidth: [50] });
            r.cell(adr.overview.businessDrivers.join(', '), { colwidth: [0] });
          });
        }

        // Strategic Alignment
        if (
          adr.overview.strategicAlignment &&
          adr.overview.strategicAlignment.length > 0
        ) {
          t.row(r => {
            r.header('Strategic Alignment', { colwidth: [50] });
            r.cell(adr.overview.strategicAlignment.join(', '), {
              colwidth: [0],
            });
          });
        }

        // Scope
        const extendedOverview = adr.overview as unknown as ExtendedOverview;
        if (extendedOverview.scope) {
          t.row(r => {
            r.header('Scope', { colwidth: [50] });
            r.cell(extendedOverview.scope || '', { colwidth: [0] });
          });
        }

        // Status
        t.row(r => {
          r.header('Status', { colwidth: [50] });
          r.cell(
            p => {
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
            },
            { colwidth: [0] }
          );
        });

        // Owner
        if (adr.overview.owner) {
          t.row(r => {
            r.header('Owner', { colwidth: [50] });
            r.cell(adr.overview.owner, { colwidth: [0] });
          });
        }

        // Contributors
        if (
          extendedOverview.contributors &&
          extendedOverview.contributors.length > 0
        ) {
          t.row(r => {
            r.header('Contributors', { colwidth: [50] });
            r.cell(extendedOverview.contributors?.join(', ') || '', {
              colwidth: [0],
            });
          });
        }

        // Priority
        if (adr.overview.priority) {
          const { priority } = adr.overview;
          t.row(r => {
            r.header('Priority', { colwidth: [50] });
            r.cell(
              p => {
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
              },
              { colwidth: [0] }
            );
          });
        }

        // Due Date
        if (extendedOverview.dueDate) {
          const { dueDate } = extendedOverview;
          t.row(r => {
            r.header('Due Date', { colwidth: [50] });
            r.cell(this.formatDate(new Date(dueDate)), { colwidth: [0] });
          });
        }

        // Approved
        t.row(r => {
          r.header('Approved', { colwidth: [50] });
          r.cell(
            p => {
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
            },
            { colwidth: [0] }
          );
        });

        // Approval Date
        if (extendedOverview.approvalDate) {
          const { approvalDate } = extendedOverview;
          t.row(r => {
            r.header('Approval Date', { colwidth: [50] });
            r.cell(this.formatDate(new Date(approvalDate)), { colwidth: [0] });
          });
        }

        // Decision at the bottom row (always show, even if empty)
        t.row(r => {
          r.header('Decision', { colwidth: [50] });
          const selectedOption = adr.decisionOutcome?.selectedOption;
          if (selectedOption) {
            r.cell(
              p => {
                p.bold(selectedOption);
              },
              { colwidth: [0] }
            );
          } else {
            r.cell('', { colwidth: [0] });
          }
        });
      },
      { width: 760 }
    );
  }

  /**
   * Add Problem Statement section (table-based format matching Wiki Markup)
   */
  private buildProblemStatementSection(
    adr: ADRTemplateContext,
    builder: ADFBuilder
  ): void {
    builder.heading(2, 'Problem Statement');

    builder.table(t => {
      // Description row with Need, Challenge, Decision (FIRST)
      if (
        adr.problemStatement.need ||
        adr.problemStatement.challenge ||
        adr.problemStatement.decisionRequired
      ) {
        t.row(r => {
          r.header('Description', { background: '#ffebe6', colwidth: [50] });
          r.cell(
            p => {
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
            },
            { colwidth: [0] }
          );
        });
      }

      // Constraints row (SECOND)
      if (adr.problemStatement.constraints) {
        const { timeline, technical, policy } =
          adr.problemStatement.constraints;

        const hasConstraints =
          (Array.isArray(timeline) && timeline.length > 0) ||
          (Array.isArray(technical) && technical.length > 0) ||
          (Array.isArray(policy) && policy.length > 0);

        if (hasConstraints) {
          t.row(r => {
            r.header('Constraints', { background: '#ffebe6', colwidth: [50] });
            r.cell(
              p => {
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
              },
              { colwidth: [0] }
            );
          });
        }
      }

      // Business Drivers row (THIRD)
      if (
        adr.overview.businessDrivers &&
        adr.overview.businessDrivers.length > 0
      ) {
        t.row(r => {
          r.header('Business Drivers', {
            background: '#ffebe6',
            colwidth: [50],
          });
          r.cell(
            p => {
              adr.overview.businessDrivers.forEach(
                (driver: string, index: number) => {
                  if (index > 0) p.text('\n');
                  p.text(`• ${driver}`);
                }
              );
            },
            { colwidth: [0] }
          );
        });
      }

      // Strategic Alignment row (FOURTH)
      if (
        adr.overview.strategicAlignment &&
        adr.overview.strategicAlignment.length > 0
      ) {
        t.row(r => {
          r.header('Strategic Alignment', {
            background: '#ffebe6',
            colwidth: [50],
          });
          r.cell(
            p => {
              adr.overview.strategicAlignment.forEach(
                (alignment: string, index: number) => {
                  if (index > 0) p.text('\n');
                  p.text(`• ${alignment}`);
                }
              );
            },
            { colwidth: [0] }
          );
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
              background: '#ffebe6',
              colwidth: [50],
            });
            r.cell(
              p => {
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
                  p.text(
                    businessMetrics.map((m: string) => `• ${m}`).join('\n')
                  );
                }
              },
              { colwidth: [0] }
            );
          });
        }
      }
    });

    builder.rule(); // Horizontal separator after Problem Statement
  }

  /**
   * Render diagrams for an ADR option
   * All diagrams are rendered sequentially, each in its own expand component
   */
  private renderDiagrams(option: ADROption, builder: ADFBuilder): void {
    if (!option.diagrams || option.diagrams.length === 0) {
      return;
    }

    const { diagrams } = option;

    // Add Diagrams header
    builder.heading(4, 'Diagrams');

    // Render each diagram sequentially, one after another
    for (const diagram of diagrams) {
      this.renderDiagramInExpand(diagram, builder);
    }
  }

  /**
   * Normalize Miro URL to embed format with required parameters
   * Ensures autoplay=true, embedMode=view_only_without_ui, and focusWidget (if present)
   */
  private normalizeMiroEmbedUrl(miroLink: string): string {
    try {
      const url = new URL(miroLink);

      // Convert /app/board/ to /app/live-embed/ if needed
      if (url.pathname.includes('/app/board/')) {
        url.pathname = url.pathname.replace('/app/board/', '/app/live-embed/');
      }

      // Set required parameters for optimal embed experience
      url.searchParams.set('autoplay', 'true');
      url.searchParams.set('embedMode', 'view_only_without_ui');

      // Convert moveToWidget to focusWidget if present
      const moveToWidget = url.searchParams.get('moveToWidget');
      if (moveToWidget) {
        url.searchParams.delete('moveToWidget');
        url.searchParams.set('focusWidget', moveToWidget);
      }

      return url.toString();
    } catch {
      // If URL parsing fails, return original link
      return miroLink;
    }
  }

  /**
   * Render a diagram in an expand component
   * Uses Miro embed if miroLink is present, otherwise renders Mermaid diagram
   * All diagrams are always wrapped in expand components for consistent UX
   */
  private renderDiagramInExpand(
    diagram: ADROptionDiagram,
    builder: ADFBuilder
  ): void {
    const title = diagram.title || 'Diagram';
    const { miroLink } = diagram;

    // Create expand component for all diagrams (Miro or Mermaid)
    builder.expand(title, expandBuilder => {
      if (miroLink) {
        // Normalize Miro URL to ensure correct embed format
        const normalizedMiroUrl = this.normalizeMiroEmbedUrl(miroLink);

        // Render Miro embed
        // CRITICAL: Miro embed via Confluence native macro (extension node)
        // These exact values are required for Confluence to render the Miro board
        expandBuilder.extension({
          extensionKey: 'miro-macro-resizing', // MUST BE EXACT - activates Miro macro
          extensionType: 'com.atlassian.confluence.macro.core', // MUST BE EXACT - core macro type
          parameters: {
            macroParams: {
              accessLink: { value: normalizedMiroUrl }, // Normalized Miro embed URL
            },
            macroMetadata: {
              schemaVersion: { value: '1' },
              placeholder: [
                {
                  // Icon shown before macro loads
                  type: 'icon',
                  data: {
                    url: 'https://miro.com/embed/confluence-cloud-app/img/miro.png',
                  },
                },
              ],
              title: 'Miro', // Display name of macro
              macroId: { value: crypto.randomUUID() }, // Unique ID per macro instance
            },
          },
          layout: 'default', // Can be 'default', 'wide', or 'full-width'
          localId: crypto.randomUUID(), // Unique ID per ADF node
        });

        // Styled description (if present) - gray italic
        if (diagram.description) {
          expandBuilder.paragraph(p => {
            p.text(diagram.description, [
              { type: 'em' },
              { type: 'textColor', attrs: { color: '#97a0af' } },
            ]);
          });
        }

        // External Miro link
        expandBuilder.paragraph(p => {
          p.link('View in Miro →', normalizedMiroUrl);
        });
      } else {
        // Render Mermaid diagram (fallback)
        // Paragraph: diagram description
        if (diagram.description) {
          expandBuilder.paragraph(diagram.description);
        }

        // Code block: Mermaid syntax
        expandBuilder.codeBlock('mermaid', diagram.mermaidSyntax);
      }
    });
  }

  /**
   * Add Options Considered section (matches Wiki Markup structure)
   */
  private buildOptionsSection(
    adr: ADRTemplateContext,
    builder: ADFBuilder
  ): void {
    builder.heading(2, 'Options Considered');

    adr.options.forEach((option: ADROption, index: number) => {
      // Remove "Option N:" prefix if present
      const optionName = this.removeOptionPrefix(option.name);
      builder.heading(3, optionName);

      if (option.overview) {
        builder.paragraph(option.overview);
      }

      // Render code examples if present (handle both camelCase and snake_case)
      const optionWithSnakeCase = option as ADROption & {
        code_examples?: CodeExampleContent[];
      };
      const codeExamples =
        option.codeExamples || optionWithSnakeCase.code_examples;
      if (codeExamples && codeExamples.length > 0) {
        this.renderCodeExamples(codeExamples, builder);
      }

      // Render diagrams if present
      this.renderDiagrams(option, builder);

      // Two-column layout: Benefits (left, 50%) | Risks (right, 50%)
      builder.layoutSection(section => {
        // Left column: Key Benefits in light green panel
        section.column(col => {
          if (option.keyBenefits && option.keyBenefits.length > 0) {
            col.panel('success', p => {
              p.paragraph(b => b.bold('Key Benefits'));
              p.bulletList(list => {
                option.keyBenefits.forEach((benefit: string) => {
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
                option.keyRisks.forEach((risk: string) => {
                  list.item(risk);
                });
              });
            });
          }
        }, 50);
      });

      // Add horizontal rule between options (but not after the last one)
      if (index < adr.options.length - 1) {
        builder.rule();
      }
    });

    builder.rule(); // Horizontal separator after Options
  }

  /**
   * Render code examples section with grouped items
   *
   * Each code example group is rendered as an expand component with:
   * - Title as the expand header
   * - Multiple text and code items inside the expand
   *
   * @param codeExamples - Array of grouped code example items
   * @param builder - ADF builder instance
   */
  private renderCodeExamples(
    codeExamples: CodeExampleContent[],
    builder: ADFBuilder
  ): void {
    builder.heading(4, 'Code Examples');

    for (const item of codeExamples) {
      if (item.type === 'group') {
        this.renderCodeExampleGroup(item as CodeExampleGroup, builder);
      }
    }
  }

  /**
   * Render a grouped code example as an expand component
   *
   * @param group - Code example group with title and items
   * @param builder - ADF builder instance
   */
  private renderCodeExampleGroup(
    group: CodeExampleGroup,
    builder: ADFBuilder
  ): void {
    builder.expand(group.title, expandBuilder => {
      for (const item of group.items) {
        if (item.type === 'text') {
          expandBuilder.paragraph(item.content);
        } else if (item.type === 'code') {
          if (item.language) {
            expandBuilder.codeBlock(item.language, item.code);
          } else {
            expandBuilder.codeBlock(item.code);
          }
        }
      }
    });
  }

  /**
   * Add Evaluation Criteria section (matches Wiki Markup structure)
   */
  private buildEvaluationCriteriaSection(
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

    // Use option order from adr.options to maintain consistency
    // Store the display name and option index for lookup
    const optionMappings = adr.options.map((option: ADROption) => ({
      displayName: this.removeOptionPrefix(option.name),
      optionIndex: option.optionIndex,
    }));

    this.buildNumericScoringTable(
      adr,
      criteria,
      criteriaNames,
      optionMappings,
      builder
    );

    builder.rule(); // Horizontal separator after Evaluation Criteria
  }

  /**
   * Build numeric scoring table with two-row format and total scores
   *
   * Renders evaluation criteria in a table format with:
   * - Header row: Criteria | Weight | Option 1 | Option 2 | ...
   * - Two rows per criterion: Score row (with background color) + Rationale row
   * - Footer row: Total scores for each option
   *
   * @param adr - The ADR template context
   * @param criteria - The evaluation criteria record
   * @param criteriaNames - Array of criteria names to render
   * @param optionMappings - Array of option display names and indices
   * @param builder - The ADF builder instance
   *
   * @example
   * ```
   * buildNumericScoringTable(adr, criteria, ['Performance', 'Cost'],
   *   [{displayName: 'Option A', optionIndex: 1}], builder);
   * ```
   */
  private buildNumericScoringTable(
    adr: ADRTemplateContext,
    criteria: Record<string, EvaluationCriteria | string>,
    criteriaNames: string[],
    optionMappings: Array<{ displayName: string; optionIndex: number }>,
    builder: ADFBuilder
  ): void {
    // Calculate total scores first
    const totalScores = this.calculateTotalScores(criteria, optionMappings);

    builder.table(t => {
      // Header row: Criteria | Weight | Option 1 | Option 2 | ...
      t.row(r => {
        r.header('Criteria', { background: '#deebff' });
        r.header('Weight', { background: '#deebff' });
        optionMappings.forEach(mapping =>
          r.header(mapping.displayName, { background: '#deebff' })
        );
      });

      // Criteria rows (two rows per criterion: score + rationale)
      criteriaNames.forEach(criteriaName => {
        const criteriaData = criteria[criteriaName];
        if (typeof criteriaData === 'string') {
          return; // Skip legacy format
        }

        const ec = criteriaData as EvaluationCriteria;

        // Score row
        t.row(r => {
          const humanReadableName = this.toHumanReadable(criteriaName);
          r.header(`${humanReadableName} (Score)`, { background: '#f4f5f7' });
          r.cell(`${ec.weight}%`);
          optionMappings.forEach(mapping => {
            const assessment = ec.options[mapping.optionIndex];
            if (assessment) {
              const bgColor = this.getScoreColor(assessment.score);
              r.cell(String(assessment.score), { background: bgColor });
            } else {
              r.cell('N/A');
            }
          });
        });

        // Rationale row
        t.row(r => {
          const humanReadableName = this.toHumanReadable(criteriaName);
          r.header(`${humanReadableName} (Rationale)`, {
            background: '#f4f5f7',
          });
          r.cell('');
          optionMappings.forEach(mapping => {
            const assessment = ec.options[mapping.optionIndex];
            r.cell(assessment?.rationale || '');
          });
        });
      });

      // Total score footer row
      t.row(r => {
        r.header('Total Score', { background: '#deebff' });
        r.cell('', { background: '#deebff' });
        optionMappings.forEach(mapping => {
          const total = totalScores[mapping.optionIndex];
          r.cell(Math.round(total).toString(), { background: '#deebff' });
        });
      });
    });
  }

  /**
   * Calculate total weighted scores for all options
   *
   * Iterates through all evaluation criteria and calculates weighted scores.
   * Formula: (score / 5) * (weight / 100) * 100 = weighted score percentage
   * Sums weighted scores across all criteria. Skips legacy string-based criteria format.
   *
   * @param criteria - The evaluation criteria record
   * @param optionMappings - Array of option display names and indices
   * @returns Record mapping optionIndex to total weighted score (0-100 scale)
   *
   * @example
   * ```
   * // For criteria with weight 40% and score 5: (5/5) * 0.4 * 100 = 40
   * // Returns { 1: 85.5, 2: 72.3 } for two options with weighted scores
   * const totals = calculateTotalScores(criteria, optionMappings);
   * ```
   */
  private calculateTotalScores(
    criteria: Record<string, EvaluationCriteria | string>,
    optionMappings: Array<{ displayName: string; optionIndex: number }>
  ): Record<number, number> {
    const totals: Record<number, number> = {};

    // Initialize totals
    optionMappings.forEach(mapping => {
      totals[mapping.optionIndex] = 0;
    });

    // Calculate weighted scores for each option across all criteria
    Object.values(criteria).forEach(criteriaData => {
      if (typeof criteriaData === 'string') {
        return; // Skip legacy format
      }

      const ec = criteriaData as EvaluationCriteria;
      Object.entries(ec.options).forEach(([optionIdx, assessment]) => {
        const idx = parseInt(optionIdx);
        const { score } = assessment as { score: number; rationale?: string };
        // Calculate weighted score: (score / 5) * (weight / 100) * 100
        const weightedScore = (score / 5) * (ec.weight / 100) * 100;
        totals[idx] += weightedScore;
      });
    });

    return totals;
  }

  /**
   * Get background color for numeric score (1-5 scale)
   *
   * Applies color-coded backgrounds to help visualize scores:
   * - 4-5: Green tint (#e3fcef) for high scores
   * - 2-3: Yellow tint (#fff4e6) for medium scores
   * - 1: Red tint (#ffebe6) for low scores
   *
   * @param score - Numeric score between 1 and 5
   * @returns Hex color code for cell background
   *
   * @example
   * ```
   * getScoreColor(5); // Returns '#e3fcef' (green)
   * getScoreColor(3); // Returns '#fff4e6' (yellow)
   * getScoreColor(1); // Returns '#ffebe6' (red)
   * ```
   */
  private getScoreColor(score: number): string {
    if (score >= 4) return '#e3fcef'; // Green tint for 4-5
    if (score >= 2) return '#fff4e6'; // Yellow tint for 2-3
    return '#ffebe6'; // Red tint for 1
  }

  /**
   * Add Decision section (table-based format matching Wiki Markup)
   */
  private async buildDecisionSection(
    adr: ADRTemplateContext,
    builder: ADFBuilder
  ): Promise<void> {
    builder.heading(2, 'Decision');

    // Always render the decision table, even if no decision outcome yet
    const outcome = adr.decisionOutcome;

    // Pre-resolve stakeholder names to mentions
    const decisionMakersNodes =
      outcome?.stakeholders?.decisionMakers &&
      Array.isArray(outcome.stakeholders.decisionMakers)
        ? await this.resolveStakeholderNames(outcome.stakeholders.decisionMakers)
        : [];

    const consultedNodes =
      outcome?.stakeholders?.consulted &&
      Array.isArray(outcome.stakeholders.consulted)
        ? await this.resolveStakeholderNames(outcome.stakeholders.consulted)
        : [];

    const informedNodes =
      outcome?.stakeholders?.informed &&
      Array.isArray(outcome.stakeholders.informed)
        ? await this.resolveStakeholderNames(outcome.stakeholders.informed)
        : [];

    builder.table(t => {
      // Selected Option row
      t.row(r => {
        r.header('Selected Option', { background: '#e3fcef', colwidth: [50] });
        r.cell(outcome?.selectedOption || '', { colwidth: [0] });
      });

      // Justification row - always render
      let justificationText = '';
      if (
        outcome?.justification &&
        Array.isArray(outcome.justification) &&
        outcome.justification.length > 0
      ) {
        justificationText = outcome.justification
          .map((j: string) => `• ${j}`)
          .join('\n');
      }
      t.row(r => {
        r.header('Justification', { background: '#e3fcef', colwidth: [50] });
        r.cell(justificationText, { colwidth: [0] });
      });

      // Stakeholders row - always render
      t.row(r => {
        r.header('Stakeholders', { background: '#e3fcef', colwidth: [50] });
        r.cell(
          p => {
            if (outcome?.stakeholders) {
              let first = true;

              if (decisionMakersNodes.length > 0) {
                if (!first) p.text('\n\n');
                p.bold('Decision Makers:').text('\n');
                p.addNodes(decisionMakersNodes);
                first = false;
              }

              if (consultedNodes.length > 0) {
                if (!first) p.text('\n\n');
                p.bold('Consulted:').text('\n');
                p.addNodes(consultedNodes);
                first = false;
              }

              if (informedNodes.length > 0) {
                if (!first) p.text('\n\n');
                p.bold('Informed:').text('\n');
                p.addNodes(informedNodes);
              }
            }
          },
          { colwidth: [0] }
        );
      });
    });

    builder.rule(); // Horizontal separator after Decision
  }

  /**
   * Add Implementation Plan section (always render with placeholder if missing)
   */
  private buildImplementationPlanSection(
    adr: ADRTemplateContext,
    builder: ADFBuilder
  ): void {
    builder.heading(2, 'Implementation Plan');

    const plan = adr.implementationPlan;
    if (!plan) {
      // Placeholder when no plan is defined
      builder.paragraph(p => {
        p.text('Implementation plan to be defined', [
          { type: 'em' },
          { type: 'textColor', attrs: { color: '#707070' } },
        ]);
      });
      builder.rule();
      return;
    }

    // Extract phases structure
    const planWithPhases = plan as typeof plan & {
      phases?: Array<{
        phase: string;
        description?: string;
        milestones?: Array<{
          milestone: string;
          dueDate?: string;
          status?: string;
        }>;
      }>;
    };

    // Collect all milestones from phases
    const allMilestones: Array<{
      milestone: string;
      description: string;
      status: string;
    }> = [];

    if (Array.isArray(planWithPhases.phases)) {
      planWithPhases.phases.forEach(phase => {
        if (phase.milestones && phase.milestones.length > 0) {
          phase.milestones.forEach(milestone => {
            allMilestones.push({
              milestone: milestone.milestone,
              description: phase.description || '',
              status: milestone.status || 'Not Started',
            });
          });
        }
      });
    }

    // Render milestones table if we have any
    if (allMilestones.length > 0) {
      builder.table(t => {
        t.row(r => {
          r.header('Milestone');
          r.header('Description');
          r.header('Status');
        });

        allMilestones.forEach(milestone => {
          t.row(r => {
            r.cell(milestone.milestone);
            r.cell(milestone.description);
            // Render status as a colored lozenge
            r.cell(p => {
              const statusColor = this.getMilestoneStatusColor(
                milestone.status
              );
              p.status(milestone.status, statusColor);
            });
          });
        });
      });
    } else {
      // Placeholder when no milestones
      builder.paragraph(p => {
        p.text('Implementation plan to be defined', [
          { type: 'em' },
          { type: 'textColor', attrs: { color: '#707070' } },
        ]);
      });
      builder.rule();
      return;
    }

    // Responsibilities table
    const responsibilitiesObj = plan.responsibilities as
      | Record<string, string>
      | undefined;

    if (
      responsibilitiesObj &&
      typeof responsibilitiesObj === 'object' &&
      Object.keys(responsibilitiesObj).length > 0
    ) {
      builder.heading(3, 'Responsibilities');
      builder.table(t => {
        t.row(r => {
          r.header('Team');
          r.header('Responsibility');
        });

        Object.entries(responsibilitiesObj).forEach(
          ([team, responsibility]) => {
            t.row(r => {
              r.cell(team);
              r.cell(String(responsibility));
            });
          }
        );
      });
    }

    builder.rule(); // Horizontal separator after Implementation Plan
  }

  /**
   * Get status color for milestone status
   */
  private getMilestoneStatusColor(
    status: string
  ): 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'neutral' {
    const lowerStatus = status.toLowerCase();
    if (lowerStatus.includes('complete') || lowerStatus.includes('done'))
      return 'green';
    if (lowerStatus.includes('progress') || lowerStatus.includes('ongoing'))
      return 'blue';
    if (lowerStatus.includes('blocked') || lowerStatus.includes('failed'))
      return 'red';
    if (lowerStatus.includes('pending') || lowerStatus.includes('not started'))
      return 'neutral';
    return 'neutral';
  }

  /**
   * Add ARB Review section (always render with placeholder if missing)
   */
  private buildARBReviewSection(
    adr: ADRTemplateContext,
    builder: ADFBuilder
  ): void {
    builder.heading(2, 'ARB Review');

    const review = adr.arbReview;
    const extendedReview = review as unknown as ExtendedARBReview;

    // Always render table with light green background (#e3fcef)
    builder.table(t => {
      // Received On row
      t.row(r => {
        r.header('Received On', { background: '#e3fcef', colwidth: [50] });
        r.cell(
          extendedReview?.receivedOn
            ? this.formatDate(new Date(extendedReview.receivedOn))
            : '',
          { background: '#e3fcef', colwidth: [0] }
        );
      });

      // Initial Screening Completed row
      t.row(r => {
        r.header('Initial Screening Completed', {
          background: '#e3fcef',
          colwidth: [50],
        });
        r.cell(
          extendedReview?.initialScreeningCompleted
            ? this.formatDate(
                new Date(extendedReview.initialScreeningCompleted)
              )
            : '',
          { background: '#e3fcef', colwidth: [0] }
        );
      });

      // Scheduled For Review row
      t.row(r => {
        r.header('Scheduled For Review', {
          background: '#e3fcef',
          colwidth: [50],
        });
        r.cell(
          extendedReview?.scheduledForReview
            ? this.formatDate(new Date(extendedReview.scheduledForReview))
            : '',
          { background: '#e3fcef', colwidth: [0] }
        );
      });

      // Recommendations row
      t.row(r => {
        r.header('Recommendations', { background: '#e3fcef', colwidth: [50] });
        r.cell(review?.recommendations || '', {
          background: '#e3fcef',
          colwidth: [0],
        });
      });

      // Next Steps row
      t.row(r => {
        r.header('Next Steps', { background: '#e3fcef', colwidth: [50] });
        r.cell(review?.nextSteps || '', {
          background: '#e3fcef',
          colwidth: [0],
        });
      });
    });

    builder.rule(); // Horizontal separator after ARB Review
  }

  /**
   * Add Related Information section (matches Wiki Markup structure)
   */
  private buildRelatedInformationSection(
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

        dependencies.forEach((dep: ADRDependency) => {
          t.row(r => {
            r.cell(dep.dependency);
            r.cell(dep.details);
            // Render status as a colored lozenge using the status component
            r.cell(p => {
              const color =
                DEPENDENCY_STATUS_COLORS[dep.status as DependencyStatus] ||
                'neutral';
              // Format status text for display (e.g., "in_progress" -> "In Progress")
              const statusText = dep.status
                .split('_')
                .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ');
              p.status(statusText, color);
            });
          });
        });
      });
    }

    // References second (matches Wiki Markup order)
    if (Array.isArray(info.references) && info.references.length > 0) {
      builder.heading(3, 'References');

      info.references.forEach(
        (ref: { reference: string; link?: string; type?: string }) => {
          if (ref.link && ref.link.length > 0) {
            builder.paragraph(p => {
              p.link(ref.reference, ref.link as string);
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
        }
      );
    }

    builder.rule(); // Horizontal separator after Related Information
  }

  /**
   * Add Tags section (matches Wiki Markup structure)
   */
  private addTagsSection(adr: ADRTemplateContext, builder: ADFBuilder): void {
    builder.heading(2, 'Tags');
    builder.paragraph(adr.tags.join(', '));
  }

  /**
   * Resolve owner field to Confluence user mention with fallback to plain text
   *
   * Attempts to resolve the owner name to a Confluence account ID. If a confident
   * match is found, returns a mention node; otherwise, returns the original text.
   * Also handles @-mentions if present in the text.
   *
   * @param owner - Owner text (plain name or @-mention)
   * @returns Mention node, plain text, or null
   */
  private async resolveOwnerMentions(
    owner: string | undefined
  ): Promise<InlineNode[] | string | null> {
    if (!owner) {
      return null;
    }

    // Check if owner contains @-mentions
    const mentions = this.parser.extractMentions(owner);

    // If @-mentions found, use the original parser-based resolution
    if (mentions.length > 0) {
      const accountIdMap = await this.userResolution.resolveUsers(mentions);
      return this.parser.parseToInlineNodes(owner, accountIdMap);
    }

    // No @-mentions, try to resolve the plain name
    // Trim the name and attempt resolution
    const trimmedName = owner.trim();
    const result = await this.userResolution.resolveUser(trimmedName);

    // If resolved, return mention node; otherwise return plain text
    if (result?.accountId) {
      return [
        {
          type: 'mention',
          attrs: {
            id: result.accountId,
            text: `@${trimmedName}`,
            accessLevel: '',
          },
        },
      ];
    }

    // No match - return original text
    return owner;
  }

  /**
   * Resolve stakeholder names to Confluence user mentions with fallback to plain text
   *
   * Attempts to resolve each name to a Confluence account ID. If a confident match
   * is found, creates a mention node; otherwise, uses plain text.
   *
   * @param names - Array of stakeholder names
   * @returns Array of ADF inline nodes (mentions or text)
   */
  private async resolveStakeholderNames(
    names: string[]
  ): Promise<InlineNode[]> {
    if (!names || names.length === 0) {
      return [];
    }

    // Resolve all names to account IDs (returns map with UserResolutionResult or null for unmatched)
    const resolutionMap = await this.userResolution.resolveUsers(names);

    // Create inline nodes for each name
    const nodes: InlineNode[] = [];
    for (let i = 0; i < names.length; i++) {
      const name = names[i];
      const result = resolutionMap.get(name);

      if (i > 0) {
        // Add newline between entries
        nodes.push({ type: 'text', text: '\n' });
      }

      // Add bullet point
      nodes.push({ type: 'text', text: '• ' });

      if (result?.accountId) {
        // Confident match found - use mention
        nodes.push({
          type: 'mention',
          attrs: {
            id: result.accountId,
            text: `@${name}`,
            accessLevel: '',
          },
        });
      } else {
        // No match or uncertain - use plain text
        nodes.push({ type: 'text', text: name });
      }
    }

    return nodes;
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

  private getApprovalStatus(status: string): string {
    if (status === 'approved') return 'Yes';
    if (status === 'rejected') return 'No';
    return 'Pending';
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

  /**
   * Convert PascalCase or snake_case strings to human-readable format
   *
   * Examples:
   * - "PerformanceMetrics" → "Performance Metrics"
   * - "performance_metrics" → "Performance Metrics"
   * - "API_Response_Time" → "API Response Time"
   * - "costEffectiveness" → "Cost Effectiveness"
   *
   * @param text - The text to format
   * @returns Human-readable formatted text
   */
  private toHumanReadable(text: string): string {
    if (!text) return '';

    // First, handle snake_case: replace underscores with spaces
    let result = text.replace(/_/g, ' ');

    // Then, handle PascalCase and camelCase: insert space before capitals
    // But preserve consecutive capitals (like API, HTTP)
    result = result.replace(/([a-z])([A-Z])/g, '$1 $2');
    result = result.replace(/([A-Z])([A-Z][a-z])/g, '$1 $2');

    // Capitalize first letter of each word
    result = result
      .split(' ')
      .map(word => {
        if (!word) return word;
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
      })
      .join(' ');

    // Preserve known acronyms in all caps (case-insensitive)
    result = result.replace(/\bApi\b/gi, 'API');
    result = result.replace(/\bHttp\b/gi, 'HTTP');
    result = result.replace(/\bHttps\b/gi, 'HTTPS');
    result = result.replace(/\bUrl\b/gi, 'URL');
    result = result.replace(/\bId\b/gi, 'ID');
    result = result.replace(/\bUi\b/gi, 'UI');
    result = result.replace(/\bUx\b/gi, 'UX');
    result = result.replace(/\bCpu\b/gi, 'CPU');
    result = result.replace(/\bRam\b/gi, 'RAM');
    result = result.replace(/\bSql\b/gi, 'SQL');
    result = result.replace(/\bDb\b/gi, 'DB');
    result = result.replace(/\bHtml\b/gi, 'HTML');
    result = result.replace(/\bCss\b/gi, 'CSS');
    result = result.replace(/\bJson\b/gi, 'JSON');
    result = result.replace(/\bXml\b/gi, 'XML');

    return result;
  }

  /**
   * Create a status label node for ADR status
   */
  private createStatusLabel(status: ADRStatus): InlineNode[] {
    const statusText = this.formatStatus(status);
    const statusLabel: ADFStatus = {
      type: 'status',
      attrs: {
        text: statusText,
        color: this.getStatusColor(status),
        localId: crypto.randomUUID(),
      },
    };
    return [statusLabel];
  }

  /**
   * Create a status label node for priority
   */
  private createPriorityLabel(priority: string | null): InlineNode[] | null {
    if (!priority) return null;
    const priorityLabel: ADFStatus = {
      type: 'status',
      attrs: {
        text: priority,
        color: this.getPriorityColor(priority),
        localId: crypto.randomUUID(),
      },
    };
    return [priorityLabel];
  }

  /**
   * Create a status label node for approval status
   */
  private createApprovalLabel(status: string): InlineNode[] {
    const approvalText = this.getApprovalStatus(status);
    const approvalLabel: ADFStatus = {
      type: 'status',
      attrs: {
        text: approvalText,
        color: this.getApprovalColor(approvalText),
        localId: crypto.randomUUID(),
      },
    };
    return [approvalLabel];
  }

  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  private formatApprovalDate(adr: ADRTemplateContext): string | null {
    // Check if decisionDate exists (from main ADR context)
    if (adr.decisionDate) {
      const date =
        typeof adr.decisionDate === 'string'
          ? new Date(adr.decisionDate)
          : adr.decisionDate;
      return this.formatDate(date);
    }

    // Fallback: Check extended overview approvalDate field
    const extendedOverview = adr.overview as unknown as ExtendedOverview;
    if (extendedOverview.approvalDate) {
      const date =
        typeof extendedOverview.approvalDate === 'string'
          ? new Date(extendedOverview.approvalDate)
          : extendedOverview.approvalDate;
      return this.formatDate(date);
    }

    return null; // No approval date available
  }

  /**
   * Remove "Option N:" prefix from option names
   */
  private removeOptionPrefix(name: string): string {
    if (!name) return '';
    // Match patterns like "Option 1:", "Option 2:", etc. at the start
    return name.replace(/^Option\s+\d+:\s*/, '');
  }
}
