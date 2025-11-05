# Data Model: Publish Initiative Releases to Confluence

**Branch**: `002-confluence-releases` | **Date**: 2025-11-05

## Overview

This document defines the data structures and transformations for publishing initiative releases to Confluence using ADF (Atlassian Document Format).

## Source Data Model

### Initiative Release Document (Input)

**Source**: `libs/resource-schemas/src/lib/schemas/initiative-releases.schema.json`

```typescript
interface InitiativeReleaseDocument {
  metadata: {
    initiative_name: string;
    initiative_id: string;
    total_releases: number;
    target_release: string;
    created?: string;
    last_updated?: string;
  };

  release_overview: {
    summary_table: Array<{
      release_id: string; // Pattern: ^REL-[0-9]{3}$
      name: string; // Max 100 chars
      sequence_number: number;
      priority_score: number; // 0-10
      user_capability: string; // Max 100 chars
      category: 'MVP' | 'CONDITIONAL' | 'DEFER';
      dependencies?: string;
    }>;

    key_insights: {
      fastest_path?: string;
      optional_enhancements?: string[];
      critical_blockers?: Array<{
        blocker: string;
        blocks_release: string;
      }>;
      decision_gates?: Array<{
        after_release: string;
        decision: string;
        condition: string;
      }>;
    };
  };

  releases: Array<{
    release_id: string;
    name: string;
    category: 'MVP' | 'CONDITIONAL' | 'DEFER';
    priority_score: number;
    scoring_breakdown?: {
      user_value?: number;
      learning_potential?: number;
      technical_risk_reduction?: number;
      dependency_minimal?: number;
    };
    value_summary: string; // Max 200 chars
    scope: {
      user_capabilities: string[];
      excluded_capabilities?: Array<{
        capability: string;
        reason: string;
        deferred_to?: string;
      }>;
    };
    validation: {
      hypothesis: string; // Max 300 chars
      metrics: Array<{
        metric: string;
        target: string;
        frequency: 'daily' | 'weekly' | 'end_of_release';
      }>;
      success_criteria?: string;
      failure_action?: string;
    };
    technical_surface?: {
      integrations?: string[];
      fhir_resources?: string[];
      workflows?: string[];
      biggest_risk?: {
        risk: string;
        mitigation: string;
      };
    };
    delivery?: {
      deployment_approach?:
        | 'feature_flag'
        | 'beta_practices'
        | 'gradual_rollout'
        | 'full_release';
      rollback_criteria?: string[];
    };
    sequencing_rationale?: string; // Max 200 chars
    dependencies?: {
      prerequisite_releases?: string[];
      parallel_releases?: string[];
      blocking_items?: Array<{
        item: string;
        owner: string;
        impact: string;
      }>;
    };
  }>;
}
```

## Target Data Model

### ADF Document Structure (Output)

**Format**: Atlassian Document Format (JSON)

```typescript
interface ADFDoc {
  version: 1;
  type: 'doc';
  content: ADFNode[];
}

// High-level structure of generated document:
{
  version: 1,
  type: 'doc',
  content: [
    // Section 1: Initiative Overview
    { type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: 'Initiative Overview' }] },
    { type: 'panel', attrs: { panelType: 'info' }, content: [/* metadata */] },
    { type: 'paragraph', content: [/* description */] },

    // Section 2: Release Overview
    { type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: 'Release Overview' }] },
    { type: 'table', content: [/* summary table rows */] },
    { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Key Insights' }] },
    { type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text: 'Fastest Path to Value' }] },
    // ... more key insights subsections

    // Section 3: Detailed Releases (one H2 per release)
    { type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: 'Detailed Releases' }] },
    { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'REL-001: Release Name' }] },
    // ... release details
    { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'REL-002: Release Name' }] },
    // ... release details
  ]
}
```

## Mapper Class Design

### InitiativeReleasesToADFMapper

**File**: `apps/product-initiatives-api/src/initiative-releases/mappers/initiative-releases-to-adf.mapper.ts`

```typescript
export class InitiativeReleasesToADFMapper {
  private validator = new ADFValidator();

  /**
   * Transform initiative release document to ADF
   */
  mapToADF(resource: InitiativeReleaseDocument): ADFDoc {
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
   */
  private buildInitiativeOverview(
    builder: ADFBuilder,
    resource: InitiativeReleaseDocument
  ): void {
    builder.heading(1, 'Initiative Overview');

    builder.panel('info', p => {
      p.paragraph(para =>
        para.strong('Initiative: ').text(resource.metadata.initiative_name)
      );
      p.paragraph(para =>
        para.strong('Initiative ID: ').text(resource.metadata.initiative_id)
      );
      p.paragraph(para =>
        para
          .strong('Total Releases: ')
          .text(String(resource.metadata.total_releases))
      );
      p.paragraph(para =>
        para.strong('Target Release: ').text(resource.metadata.target_release)
      );
      if (resource.metadata.created) {
        p.paragraph(para =>
          para.strong('Created: ').text(resource.metadata.created)
        );
      }
      if (resource.metadata.last_updated) {
        p.paragraph(para =>
          para.strong('Last Updated: ').text(resource.metadata.last_updated)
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
    resource: InitiativeReleaseDocument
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
    summaryTable: InitiativeReleaseDocument['release_overview']['summary_table']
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

          // Category with status badge
          row.cellWithBuilder(cellBuilder => {
            const colorMap = {
              MVP: 'green',
              CONDITIONAL: 'yellow',
              DEFER: 'grey',
            } as const;
            cellBuilder.status({
              text: release.category,
              color: colorMap[release.category],
              localId: `status-${release.release_id}`,
            });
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
    insights: InitiativeReleaseDocument['release_overview']['key_insights']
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
    resource: InitiativeReleaseDocument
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
    release: InitiativeReleaseDocument['releases'][0]
  ): void {
    // H2 heading with release ID and name
    builder.heading(2, `${release.release_id}: ${release.name}`);

    // Basic info panel
    builder.panel('info', p => {
      p.paragraph(para => para.strong('Category: ').text(release.category));
      p.paragraph(para =>
        para.strong('Priority Score: ').text(release.priority_score.toFixed(1))
      );
      p.paragraph(para =>
        para.strong('Value Summary: ').text(release.value_summary)
      );
      if (release.sequencing_rationale) {
        p.paragraph(para =>
          para
            .strong('Sequencing Rationale: ')
            .text(release.sequencing_rationale)
        );
      }
    });

    // Scoring breakdown (optional)
    if (release.scoring_breakdown) {
      builder.heading(3, 'Scoring Breakdown');
      builder.table(tableBuilder => {
        tableBuilder.row(row => {
          row.header('Dimension');
          row.header('Score');
        });
        if (release.scoring_breakdown.user_value !== undefined) {
          tableBuilder.row(row => {
            row.cell('User Value');
            row.cell(release.scoring_breakdown!.user_value!.toFixed(1));
          });
        }
        if (release.scoring_breakdown.learning_potential !== undefined) {
          tableBuilder.row(row => {
            row.cell('Learning Potential');
            row.cell(release.scoring_breakdown!.learning_potential!.toFixed(1));
          });
        }
        if (release.scoring_breakdown.technical_risk_reduction !== undefined) {
          tableBuilder.row(row => {
            row.cell('Technical Risk Reduction');
            row.cell(
              release.scoring_breakdown!.technical_risk_reduction!.toFixed(1)
            );
          });
        }
        if (release.scoring_breakdown.dependency_minimal !== undefined) {
          tableBuilder.row(row => {
            row.cell('Dependency Minimal');
            row.cell(release.scoring_breakdown!.dependency_minimal!.toFixed(1));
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
      para.strong('Hypothesis: ').text(release.validation.hypothesis)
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
          .strong('Success Criteria: ')
          .text(release.validation.success_criteria)
      );
    }
    if (release.validation.failure_action) {
      builder.paragraph(para =>
        para.strong('Failure Action: ').text(release.validation.failure_action)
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
          for (const integration of release.technical_surface.integrations!) {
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
          for (const resource of release.technical_surface.fhir_resources!) {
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
          for (const workflow of release.technical_surface.workflows!) {
            list.item(workflow);
          }
        });
      }

      if (release.technical_surface.biggest_risk) {
        builder.heading(4, 'Biggest Risk');
        builder.panel('warning', p => {
          p.paragraph(para =>
            para
              .strong('Risk: ')
              .text(release.technical_surface!.biggest_risk!.risk)
          );
          p.paragraph(para =>
            para
              .strong('Mitigation: ')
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
            .strong('Deployment Approach: ')
            .text(release.delivery.deployment_approach)
        );
      }

      if (
        release.delivery.rollback_criteria &&
        release.delivery.rollback_criteria.length > 0
      ) {
        builder.heading(4, 'Rollback Criteria');
        builder.bulletList(list => {
          for (const criterion of release.delivery.rollback_criteria!) {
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
          for (const prereq of release.dependencies.prerequisite_releases!) {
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
          for (const parallel of release.dependencies.parallel_releases!) {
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
          for (const item of release.dependencies.blocking_items!) {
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
```

## Publisher Service Design

### InitiativeReleasesConfluencePublisherService

**File**: `apps/product-initiatives-api/src/initiative-releases/services/initiative-releases-confluence-publisher.service.ts`

```typescript
export interface PublishResult {
  success: boolean;
  pageUrl?: string;
  error?: string;
}

@Injectable()
export class InitiativeReleasesConfluencePublisherService {
  private mapper = new InitiativeReleasesToADFMapper();

  constructor(
    private readonly fileStorage: InitiativeReleasesStorageService,
    private readonly confluenceService: ConfluenceService
  ) {}

  async publish(id: string): Promise<PublishResult> {
    try {
      // 1. Load initiative release from file storage
      const release = await this.fileStorage.findById(id);
      if (!release) {
        throw new NotFoundException(
          `Initiative release with ID ${id} not found`
        );
      }

      // 2. Validate confluencePageUrl exists
      if (
        !release.confluencePageUrl ||
        release.confluencePageUrl.trim() === ''
      ) {
        throw new BadRequestException(
          'Confluence page URL is required. Please set it via update_initiative_releases first.'
        );
      }

      // 3. Extract page ID from URL
      const pageId = this.extractPageIdFromUrl(release.confluencePageUrl);
      if (!pageId) {
        throw new BadRequestException('Invalid Confluence page URL format');
      }

      // 4. Transform to ADF using mapper
      const adfDoc = this.mapper.mapToADF(release);
      const content = JSON.stringify(adfDoc);

      // 5. Update Confluence page
      await this.confluenceService.updatePage(
        pageId,
        content,
        undefined,
        'atlas_doc_format'
      );

      return {
        success: true,
        pageUrl: release.confluencePageUrl,
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to publish: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`,
      };
    }
  }

  private extractPageIdFromUrl(url: string): string | null {
    try {
      const match = url.match(/\/pages\/(\d+)/);
      return match ? match[1] : null;
    } catch {
      return null;
    }
  }
}
```

## State Transitions

No complex state transitions in this feature. The flow is linear:

```
1. Initiative Release exists in file storage (with or without confluencePageUrl)
   ↓
2. User sets confluencePageUrl via update_initiative_releases tool
   ↓
3. User calls publish_initiative_releases tool
   ↓
4. System transforms to ADF → validates → updates Confluence page
   ↓
5. Success or error result returned to user
```

## Validation Rules

### Input Validation

- `id` parameter must be a valid UUID
- Initiative release with `id` must exist in file storage
- `confluencePageUrl` must be set and non-empty
- `confluencePageUrl` must match the pattern `/pages/\d+/`

### ADF Validation

- Generated ADF must pass `ADFValidator.validate()`
- All table rows must have the same number of cells as headers
- Heading levels must be sequential (no skipping from H1 to H3)
- Status badges must have unique `localId` values within the document

### Business Logic Validation

- None required - data is already validated when creating/updating the initiative release

## Relationships

```
InitiativeReleasesConfluencePublisherService
  ├── depends on → InitiativeReleasesStorageService (to load release data)
  ├── depends on → ConfluenceService (to update Confluence page)
  └── uses → InitiativeReleasesToADFMapper (to transform data)

InitiativeReleasesToADFMapper
  ├── uses → ADFBuilder (from @product-initiatives-api/confluence-client)
  └── uses → ADFValidator (from @product-initiatives-api/confluence-client)

InitiativeReleasesController
  └── depends on → InitiativeReleasesConfluencePublisherService (for publish endpoint)

MCP Server (initiative-releases.tools.ts)
  └── calls → POST /initiative-releases/:id/publish (controller endpoint)
```

## Performance Considerations

- **Mapper**: O(n) where n = number of releases. For 50 releases with avg 10 fields each, ~500 nodes generated
- **ADF Builder**: Streaming approach, no intermediate collections stored
- **Validation**: Single pass over generated ADF, O(n) in document size
- **Network**: Single HTTP request to Confluence API, ~100KB payload for 50 releases
- **Total Time**: ~5-10 seconds for 50 releases (within 15-second goal)

## Extension Points

Future enhancements could add:

- Batch publishing (publish multiple releases at once)
- Custom ADF templates (allow users to customize document structure)
- Diff view (show what changed since last publish)
- Publishing history (track when/who published each version)
- Export to PDF (via Confluence export API)
