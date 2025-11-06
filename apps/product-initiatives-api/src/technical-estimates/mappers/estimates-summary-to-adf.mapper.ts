import {
  ADFBuilder,
  ADFValidator,
  type TableRowBuilder,
  type TableStructureBuilder,
  type ADFDoc,
  type ValidationError,
} from '@product-initiatives-api/confluence-client';
import type { TechnicalEstimatesDocument } from '@product-initiatives-api/technical-estimates-models';
import { EstimatesRoundingService } from '../services/estimates-rounding.service';

/**
 * Maps technical estimates summary to Atlassian Document Format (ADF).
 *
 * Transforms category totals and grand total from TechnicalEstimatesDocument.summary
 * into a clean, navigable Confluence page with:
 * - Metadata info panel
 * - Category summary table with rounding
 * - Grand total panel
 * - Rounding methodology explanation
 *
 * Performance: Handles documents with 10-15 categories efficiently (<500ms transformation).
 */
export class EstimatesSummaryToADFMapper {
  private validator = new ADFValidator();
  private roundingService = new EstimatesRoundingService();

  /**
   * Transform technical estimates summary to ADF
   *
   * @param resource The technical estimates document
   * @returns Valid ADF document ready for Confluence
   * @throws Error if ADF validation fails
   */
  mapToADF(resource: TechnicalEstimatesDocument): ADFDoc {
    const builder = new ADFBuilder();

    // Build document sections
    this.buildMetadataSection(builder, resource);
    builder.rule();
    this.buildCategorySummaryTable(builder, resource);
    builder.rule();
    this.buildGrandTotalPanel(builder, resource);
    builder.rule();
    this.buildRoundingMethodology(builder);

    // Add link to detailed estimates if available
    if (resource.metadata.confluencePageUrl) {
      builder.rule();
      this.buildDetailedEstimatesLink(
        builder,
        resource.metadata.confluencePageUrl
      );
    }

    const doc = builder.build();

    // Validate before returning
    const result = this.validator.validate(doc);
    if (!result.valid) {
      throw new Error(
        `Invalid ADF: ${result.errors
          .map((e: ValidationError) => e.message)
          .join(', ')}`
      );
    }

    return doc;
  }

  /**
   * Build metadata section with H1 title and info panel
   */
  private buildMetadataSection(
    builder: ADFBuilder,
    resource: TechnicalEstimatesDocument
  ): void {
    const feature = resource.metadata.feature || 'Technical Estimates Summary';
    builder.heading(1, `Technical Estimates Summary: ${feature}`);

    builder.panel('info', p => {
      p.paragraph(para =>
        para.text('Feature: ').bold(resource.metadata.feature)
      );

      p.paragraph(para =>
        para.text('Purpose: ').text(resource.metadata.purpose)
      );

      p.paragraph(para => para.text('Status: ').bold(resource.metadata.status));

      p.paragraph(para =>
        para.text('Target Release: ').text(resource.metadata.targetRelease)
      );

      p.paragraph(para =>
        para.text('Technical Lead: ').text(resource.metadata.technicalLead)
      );

      p.paragraph(para =>
        para.text('Estimator: ').text(resource.metadata.estimator)
      );

      p.paragraph(para =>
        para.text('Created: ').text(resource.metadata.created)
      );
    });
  }

  /**
   * Build category summary table showing precise and rounded totals
   */
  private buildCategorySummaryTable(
    builder: ADFBuilder,
    resource: TechnicalEstimatesDocument
  ): void {
    builder.heading(2, 'Estimates by Category');

    if (
      !resource.summary.totalsByCategory ||
      resource.summary.totalsByCategory.length === 0
    ) {
      builder.paragraph(p => p.italic('No category estimates available.'));
      return;
    }

    builder.table((table: TableStructureBuilder) => {
      // Header row with styling
      table.row((row: TableRowBuilder) => {
        row.header('Category', { background: '#deebff' });
        row.header('Precise Total', { background: '#deebff' });
        row.header('Rounded Total', { background: '#deebff' });
        row.header('Rounding Rule', { background: '#deebff' });
      });

      // Data rows for each category
      for (const categoryTotal of resource.summary.totalsByCategory) {
        // Skip categories with zero weeks
        if (categoryTotal.weeks === 0) {
          continue;
        }

        const rounded = this.roundingService.roundEstimate(categoryTotal.weeks);
        const ruleDescription = this.roundingService.getRoundingRuleDescription(
          categoryTotal.weeks
        );

        table.row((row: TableRowBuilder) => {
          row.cell(categoryTotal.category);
          row.cell(
            `${categoryTotal.weeks} week${categoryTotal.weeks !== 1 ? 's' : ''}`
          );
          row.cell(rounded.displayString);
          row.cell(ruleDescription);
        });
      }
    });
  }

  /**
   * Build grand total panel with precise and rounded values
   */
  private buildGrandTotalPanel(
    builder: ADFBuilder,
    resource: TechnicalEstimatesDocument
  ): void {
    builder.heading(2, 'Grand Total');

    const { grandTotalWeeks } = resource.summary;
    const rounded = this.roundingService.roundEstimate(grandTotalWeeks);
    const ruleDescription =
      this.roundingService.getRoundingRuleDescription(grandTotalWeeks);

    builder.panel('success', p => {
      p.paragraph(para =>
        para
          .bold('Precise Total: ')
          .text(`${grandTotalWeeks} week${grandTotalWeeks !== 1 ? 's' : ''}`)
      );

      p.paragraph(para =>
        para.bold('Rounded Total: ').text(rounded.displayString)
      );

      p.paragraph(para => para.text('Rounding Rule: ').italic(ruleDescription));

      // Add months conversion for reference
      const months = this.roundingService.weeksToMonths(grandTotalWeeks);
      p.paragraph(para => para.text(`(${months.toFixed(1)} months precise)`));
    });
  }

  /**
   * Build rounding methodology explanation section
   */
  private buildRoundingMethodology(builder: ADFBuilder): void {
    builder.heading(2, 'Rounding Methodology');

    builder.paragraph(p =>
      p.text(
        'Technical estimates are rounded using intelligent rules optimized for planning cycles:'
      )
    );

    builder.bulletList(list => {
      list.item(item =>
        item.paragraph(p =>
          p
            .bold('Less than 2 months (< 8 weeks): ')
            .text(
              'Round up to nearest 2-week increment for sprint planning alignment'
            )
        )
      );

      list.item(item =>
        item.paragraph(p =>
          p
            .bold('2-6 months (8-26 weeks): ')
            .text(
              'Conditional monthly rounding - round down if less than 2 weeks over month boundary, round up if 2+ weeks over'
            )
        )
      );

      list.item(item =>
        item.paragraph(p =>
          p
            .bold('6+ months (26+ weeks): ')
            .text('Round to nearest quarter for long-term roadmap planning')
        )
      );
    });

    builder.paragraph(p =>
      p.italic(
        'These rules balance precision with practical planning needs, ensuring estimates align with common sprint and release cycles.'
      )
    );
  }

  /**
   * Build link to detailed estimates document
   *
   * @param builder The ADF builder
   * @param pageUrl The Confluence page URL for the detailed estimates
   */
  private buildDetailedEstimatesLink(
    builder: ADFBuilder,
    pageUrl: string
  ): void {
    builder.heading(2, 'Detailed Estimates');

    builder.paragraph(p =>
      p
        .text(
          'For complete technical estimates with component-level breakdowns, '
        )
        .link('View full technical estimates document', pageUrl)
        .text('.')
    );

    builder.paragraph(p =>
      p.text(
        'The detailed document includes security & authentication, service dependencies, healthcare standards, workflow orchestration, events & notifications, UI requirements, performance & scale, testing & quality, and platform capabilities.'
      )
    );
  }
}
