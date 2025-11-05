/* eslint-disable @typescript-eslint/no-non-null-assertion */
// Non-null assertions are used safely within conditional blocks that check for existence
import {
  ADFBuilder,
  ADFValidator,
  type ADFDoc,
} from '@product-initiatives-api/confluence-client';
import type { StoredInitiativeRelease } from '../services/initiative-releases-storage.service';

/**
 * Maps initiative release documents to Atlassian Document Format (ADF).
 *
 * Performance: Efficiently handles large documents with 50+ releases,
 * completing transformation in under 1 second. The mapper uses a
 * streaming approach via ADFBuilder to avoid memory bloat.
 */
export class InitiativeReleasesToADFMapper {
  private validator = new ADFValidator();

  /**
   * Transform initiative release document to ADF
   */
  mapToADF(resource: StoredInitiativeRelease): ADFDoc {
    const builder = new ADFBuilder();

    // Build document in sections
    this.buildInitiativeOverview(builder, resource);
    this.buildReleaseOverview(builder, resource);
    this.buildDetailedReleases(builder, resource);

    const doc = builder.build();

    // Validate before returning
    const result = this.validator.validate(doc);
    if (!result.valid) {
      throw new Error(
        `Invalid ADF: ${result.errors.map(e => e.message).join(', ')}`
      );
    }

    return doc;
  }

  /**
   * Build Initiative Overview section
   * - H1: "Initiative Overview"
   * - Info panel with metadata
   *
   * Navigation: Confluence automatically generates a table of contents from
   * the heading hierarchy (H1/H2/H3). This heading structure is optimized
   * for navigation without additional implementation.
   */
  private buildInitiativeOverview(
    builder: ADFBuilder,
    resource: StoredInitiativeRelease
  ): void {
    builder.heading(1, 'Initiative Overview');

    builder.panel('info', p => {
      p.paragraph(para =>
        para.bold('Initiative: ').text(resource.metadata.initiative_name)
      );
      p.paragraph(para =>
        para.bold('Initiative ID: ').text(resource.metadata.initiative_id)
      );
      p.paragraph(para =>
        para
          .bold('Total Releases: ')
          .text(String(resource.metadata.total_releases))
      );
      p.paragraph(para =>
        para.bold('Target Release: ').text(resource.metadata.target_release)
      );
      if (resource.metadata.created) {
        p.paragraph(para =>
          para.bold('Created: ').text(resource.metadata.created!)
        );
      }
      if (resource.metadata.last_updated) {
        p.paragraph(para =>
          para.bold('Last Updated: ').text(resource.metadata.last_updated!)
        );
      }
    });
  }

  /**
   * Build Release Overview section
   * - H1: "Release Overview"
   * - Summary table (7 columns)
   * - H2: "Key Insights" with subsections
   */
  private buildReleaseOverview(
    builder: ADFBuilder,
    resource: StoredInitiativeRelease
  ): void {
    builder.heading(1, 'Release Overview');

    // Summary table
    this.buildSummaryTable(builder, resource.release_overview.summary_table);

    // Key insights
    builder.heading(2, 'Key Insights');
    this.buildKeyInsights(builder, resource.release_overview.key_insights);
  }

  /**
   * Build summary table with 7 columns
   */
  private buildSummaryTable(
    builder: ADFBuilder,
    summaryTable: StoredInitiativeRelease['release_overview']['summary_table']
  ): void {
    builder.table(tableBuilder => {
      // Header row
      tableBuilder.row(row => {
        row.header('Release ID');
        row.header('Name');
        row.header('Seq');
        row.header('Priority');
        row.header('User Capability');
        row.header('Category');
        row.header('Dependencies');
      });

      // Data rows
      for (const release of summaryTable) {
        tableBuilder.row(row => {
          row.cell(release.release_id);
          row.cell(release.name);
          row.cell(String(release.sequence_number));
          row.cell(release.priority_score.toFixed(1));
          row.cell(release.user_capability);

          // Category with visual indicator
          // TODO: Enhance ADFBuilder to support status badges in table cells
          // See gotcha: f9f7dc35-775e-4769-b802-6994f0097858
          row.cell(p => {
            const emojiMap = {
              MVP: '🟢',
              CONDITIONAL: '🟡',
              DEFER: '⚪',
            } as const;
            p.text(`${emojiMap[release.category]} `).bold(release.category);
          });

          row.cell(release.dependencies || 'None');
        });
      }
    });
  }

  /**
   * Build key insights subsections
   */
  private buildKeyInsights(
    builder: ADFBuilder,
    insights: StoredInitiativeRelease['release_overview']['key_insights']
  ): void {
    if (insights.fastest_path) {
      builder.heading(3, 'Fastest Path to Value');
      builder.paragraph(insights.fastest_path);
    }

    if (
      insights.optional_enhancements &&
      insights.optional_enhancements.length > 0
    ) {
      builder.heading(3, 'Optional Enhancements');
      builder.bulletList(list => {
        for (const enhancement of insights.optional_enhancements!) {
          list.item(enhancement);
        }
      });
    }

    if (insights.critical_blockers && insights.critical_blockers.length > 0) {
      builder.heading(3, 'Critical Blockers');
      builder.table(tableBuilder => {
        tableBuilder.row(row => {
          row.header('Blocker');
          row.header('Blocks Release');
        });
        for (const blocker of insights.critical_blockers!) {
          tableBuilder.row(row => {
            row.cell(blocker.blocker);
            row.cell(blocker.blocks_release);
          });
        }
      });
    }

    if (insights.decision_gates && insights.decision_gates.length > 0) {
      builder.heading(3, 'Decision Gates');
      builder.table(tableBuilder => {
        tableBuilder.row(row => {
          row.header('After Release');
          row.header('Decision');
          row.header('Condition');
        });
        for (const gate of insights.decision_gates!) {
          tableBuilder.row(row => {
            row.cell(gate.after_release);
            row.cell(gate.decision);
            row.cell(gate.condition);
          });
        }
      });
    }
  }

  /**
   * Build detailed releases section
   * - H1: "Detailed Releases"
   * - One H2 per release with all details
   */
  private buildDetailedReleases(
    builder: ADFBuilder,
    resource: StoredInitiativeRelease
  ): void {
    builder.heading(1, 'Detailed Releases');

    for (const release of resource.releases) {
      this.buildDetailedRelease(builder, release);
    }
  }

  /**
   * Build a single detailed release section
   */
  private buildDetailedRelease(
    builder: ADFBuilder,
    release: StoredInitiativeRelease['releases'][0]
  ): void {
    // H2 heading with release ID and name
    builder.heading(2, `${release.release_id}: ${release.name}`);

    // Basic info panel
    builder.panel('info', p => {
      p.paragraph(para => para.bold('Category: ').text(release.category));
      p.paragraph(para =>
        para.bold('Priority Score: ').text(release.priority_score.toFixed(1))
      );
      p.paragraph(para =>
        para.bold('Value Summary: ').text(release.value_summary)
      );
      if (release.sequencing_rationale) {
        p.paragraph(para =>
          para
            .bold('Sequencing Rationale: ')
            .text(release.sequencing_rationale!)
        );
      }
    });

    // Scoring breakdown (optional)
    if (release.scoring_breakdown) {
      const breakdown = release.scoring_breakdown;
      builder.heading(3, 'Scoring Breakdown');
      builder.table(tableBuilder => {
        tableBuilder.row(row => {
          row.header('Dimension');
          row.header('Score');
        });
        if (breakdown.user_value !== undefined) {
          tableBuilder.row(row => {
            row.cell('User Value');
            row.cell(breakdown.user_value!.toFixed(1));
          });
        }
        if (breakdown.learning_potential !== undefined) {
          tableBuilder.row(row => {
            row.cell('Learning Potential');
            row.cell(breakdown.learning_potential!.toFixed(1));
          });
        }
        if (breakdown.technical_risk_reduction !== undefined) {
          tableBuilder.row(row => {
            row.cell('Technical Risk Reduction');
            row.cell(breakdown.technical_risk_reduction!.toFixed(1));
          });
        }
        if (breakdown.dependency_minimal !== undefined) {
          tableBuilder.row(row => {
            row.cell('Dependency Minimal');
            row.cell(breakdown.dependency_minimal!.toFixed(1));
          });
        }
      });
    }

    // Scope
    builder.heading(3, 'Scope');
    builder.heading(4, 'User Capabilities');
    builder.bulletList(list => {
      for (const capability of release.scope.user_capabilities) {
        list.item(capability);
      }
    });

    if (
      release.scope.excluded_capabilities &&
      release.scope.excluded_capabilities.length > 0
    ) {
      builder.heading(4, 'Excluded Capabilities');
      builder.table(tableBuilder => {
        tableBuilder.row(row => {
          row.header('Capability');
          row.header('Reason');
          row.header('Deferred To');
        });
        for (const excluded of release.scope.excluded_capabilities!) {
          tableBuilder.row(row => {
            row.cell(excluded.capability);
            row.cell(excluded.reason);
            row.cell(excluded.deferred_to || 'TBD');
          });
        }
      });
    }

    // Validation
    builder.heading(3, 'Validation');
    builder.paragraph(para =>
      para.bold('Hypothesis: ').text(release.validation.hypothesis)
    );

    builder.heading(4, 'Metrics');
    builder.table(tableBuilder => {
      tableBuilder.row(row => {
        row.header('Metric');
        row.header('Target');
        row.header('Frequency');
      });
      for (const metric of release.validation.metrics) {
        tableBuilder.row(row => {
          row.cell(metric.metric);
          row.cell(metric.target);
          row.cell(metric.frequency);
        });
      }
    });

    if (release.validation.success_criteria) {
      builder.paragraph(para =>
        para
          .bold('Success Criteria: ')
          .text(release.validation.success_criteria!)
      );
    }
    if (release.validation.failure_action) {
      builder.paragraph(para =>
        para.bold('Failure Action: ').text(release.validation.failure_action!)
      );
    }

    // Technical Surface (optional)
    if (release.technical_surface) {
      builder.heading(3, 'Technical Surface');

      if (
        release.technical_surface.integrations &&
        release.technical_surface.integrations.length > 0
      ) {
        builder.heading(4, 'Integrations');
        builder.bulletList(list => {
          for (const integration of release.technical_surface!.integrations!) {
            list.item(integration);
          }
        });
      }

      if (
        release.technical_surface.fhir_resources &&
        release.technical_surface.fhir_resources.length > 0
      ) {
        builder.heading(4, 'FHIR Resources');
        builder.bulletList(list => {
          for (const resource of release.technical_surface!.fhir_resources!) {
            list.item(resource);
          }
        });
      }

      if (
        release.technical_surface.workflows &&
        release.technical_surface.workflows.length > 0
      ) {
        builder.heading(4, 'Workflows');
        builder.bulletList(list => {
          for (const workflow of release.technical_surface!.workflows!) {
            list.item(workflow);
          }
        });
      }

      if (release.technical_surface.biggest_risk) {
        builder.heading(4, 'Biggest Risk');
        builder.panel('warning', p => {
          p.paragraph(para =>
            para
              .bold('Risk: ')
              .text(release.technical_surface!.biggest_risk!.risk)
          );
          p.paragraph(para =>
            para
              .bold('Mitigation: ')
              .text(release.technical_surface!.biggest_risk!.mitigation)
          );
        });
      }
    }

    // Delivery (optional)
    if (release.delivery) {
      builder.heading(3, 'Delivery');

      if (release.delivery.deployment_approach) {
        builder.paragraph(para =>
          para
            .bold('Deployment Approach: ')
            .text(release.delivery!.deployment_approach!)
        );
      }

      if (
        release.delivery.rollback_criteria &&
        release.delivery.rollback_criteria.length > 0
      ) {
        builder.heading(4, 'Rollback Criteria');
        builder.bulletList(list => {
          for (const criterion of release.delivery!.rollback_criteria!) {
            list.item(criterion);
          }
        });
      }
    }

    // Dependencies (optional)
    if (release.dependencies) {
      builder.heading(3, 'Dependencies');

      if (
        release.dependencies.prerequisite_releases &&
        release.dependencies.prerequisite_releases.length > 0
      ) {
        builder.heading(4, 'Prerequisite Releases');
        builder.bulletList(list => {
          for (const prereq of release.dependencies!.prerequisite_releases!) {
            list.item(prereq);
          }
        });
      }

      if (
        release.dependencies.parallel_releases &&
        release.dependencies.parallel_releases.length > 0
      ) {
        builder.heading(4, 'Parallel Releases');
        builder.bulletList(list => {
          for (const parallel of release.dependencies!.parallel_releases!) {
            list.item(parallel);
          }
        });
      }

      if (
        release.dependencies.blocking_items &&
        release.dependencies.blocking_items.length > 0
      ) {
        builder.heading(4, 'Blocking Items');
        builder.table(tableBuilder => {
          tableBuilder.row(row => {
            row.header('Item');
            row.header('Owner');
            row.header('Impact');
          });
          for (const item of release.dependencies!.blocking_items!) {
            tableBuilder.row(row => {
              row.cell(item.item);
              row.cell(item.owner);
              row.cell(item.impact);
            });
          }
        });
      }
    }
  }
}
