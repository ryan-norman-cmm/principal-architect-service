import { describe, it, expect, beforeEach } from 'vitest';
import { InitiativeReleasesToADFMapper } from './initiative-releases-to-adf.mapper';
import type { StoredInitiativeRelease } from '../services/initiative-releases-storage.service';

describe('InitiativeReleasesToADFMapper', () => {
  let mapper: InitiativeReleasesToADFMapper;

  beforeEach(() => {
    mapper = new InitiativeReleasesToADFMapper();
  });

  const mockRelease: StoredInitiativeRelease = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    confluencePageUrl:
      'https://test.atlassian.net/wiki/spaces/TEST/pages/123/Page',
    metadata: {
      initiative_name: 'Test Initiative',
      initiative_id: 'INIT-001',
      total_releases: 3,
      target_release: 'MVP Phase 1',
      created: '2025-01-01',
      last_updated: '2025-01-05',
    },
    release_overview: {
      summary_table: [
        {
          release_id: 'REL-001',
          name: 'Foundation',
          sequence_number: 1,
          priority_score: 9.5,
          user_capability: 'User authentication',
          category: 'MVP',
          dependencies: 'None',
        },
        {
          release_id: 'REL-002',
          name: 'Dashboard',
          sequence_number: 2,
          priority_score: 8.0,
          user_capability: 'View dashboard',
          category: 'CONDITIONAL',
        },
      ],
      key_insights: {
        fastest_path: 'Focus on REL-001 first',
        optional_enhancements: ['REL-002', 'REL-003'],
        critical_blockers: [
          {
            blocker: 'Auth service dependency',
            blocks_release: 'REL-001',
          },
        ],
        decision_gates: [
          {
            after_release: 'REL-001',
            decision: 'Evaluate dashboard need',
            condition: 'User feedback positive',
          },
        ],
      },
    },
    releases: [
      {
        release_id: 'REL-001',
        name: 'Foundation',
        category: 'MVP',
        priority_score: 9.5,
        scoring_breakdown: {
          user_value: 10,
          learning_potential: 9,
          technical_risk_reduction: 8,
          dependency_minimal: 10,
        },
        value_summary: 'Core authentication and user management',
        scope: {
          user_capabilities: ['Login', 'Logout', 'Profile'],
          excluded_capabilities: [
            {
              capability: 'Social login',
              reason: 'Not MVP',
              deferred_to: 'REL-003',
            },
          ],
        },
        validation: {
          hypothesis: 'Users need basic auth',
          metrics: [
            {
              metric: 'Login success rate',
              target: '95%',
              frequency: 'daily',
            },
          ],
          success_criteria: 'Users can authenticate',
          failure_action: 'Rollback and investigate',
        },
        technical_surface: {
          integrations: ['Auth0'],
          fhir_resources: ['Patient'],
          workflows: ['Login flow'],
          biggest_risk: {
            risk: 'Auth0 integration complexity',
            mitigation: 'Thorough testing',
          },
        },
        delivery: {
          deployment_approach: 'feature_flag',
          rollback_criteria: ['Error rate > 5%'],
        },
        sequencing_rationale: 'Foundation for all other releases',
        dependencies: {
          prerequisite_releases: [],
          parallel_releases: [],
          blocking_items: [
            {
              item: 'Auth0 setup',
              owner: 'DevOps',
              impact: 'Blocks release',
            },
          ],
        },
      },
    ],
    createdAt: new Date('2025-01-01'),
    updatedAt: new Date('2025-01-05'),
  };

  // T017: Unit test for mapToADF() - complete data mapping
  describe('mapToADF()', () => {
    it('should transform complete release data to valid ADF', () => {
      const result = mapper.mapToADF(mockRelease);

      expect(result).toBeDefined();
      expect(result.version).toBe(1);
      expect(result.type).toBe('doc');
      expect(result.content).toBeInstanceOf(Array);
      expect(result.content.length).toBeGreaterThan(0);
    });

    // T018: Unit test for mapToADF() - ADF validation passes
    it('should generate ADF that passes validation', () => {
      const result = mapper.mapToADF(mockRelease);

      // Should not throw validation error
      expect(result).toBeDefined();
      expect(result.version).toBe(1);
      expect(result.type).toBe('doc');
    });
  });

  // T019: Unit test for buildInitiativeOverview() - metadata panel generation
  describe('buildInitiativeOverview()', () => {
    it('should create initiative overview with metadata panel', () => {
      const result = mapper.mapToADF(mockRelease);
      const { content } = result;

      // Find Initiative Overview heading
      const overviewHeading = content.find(
        (node: any) =>
          node.type === 'heading' &&
          node.attrs?.level === 1 &&
          node.content?.[0]?.text === 'Initiative Overview'
      );
      expect(overviewHeading).toBeDefined();

      // Find info panel after heading
      const panelIndex = content.indexOf(overviewHeading) + 1;
      const panel = content[panelIndex];
      expect(panel?.type).toBe('panel');
      expect(panel?.attrs?.panelType).toBe('info');
    });
  });

  // T020: Unit test for buildReleaseOverview() - summary table with 7 columns
  describe('buildReleaseOverview()', () => {
    it('should create release overview with 7-column summary table', () => {
      const result = mapper.mapToADF(mockRelease);
      const { content } = result;

      // Find Release Overview heading
      const overviewHeading = content.find(
        (node: any) =>
          node.type === 'heading' &&
          node.attrs?.level === 1 &&
          node.content?.[0]?.text === 'Release Overview'
      );
      expect(overviewHeading).toBeDefined();

      // Find table
      const table = content.find((node: any) => node.type === 'table');
      expect(table).toBeDefined();
      expect(table.content).toBeInstanceOf(Array);

      // Check header row has 7 columns
      const headerRow = table.content[0];
      expect(headerRow.content.length).toBe(7);
    });
  });

  // T021: Unit test for buildSummaryTable() - status badge color mapping
  describe('buildSummaryTable()', () => {
    it('should map category to visual indicators (emoji + bold)', () => {
      const result = mapper.mapToADF(mockRelease);
      const { content } = result;

      const table = content.find((node: any) => node.type === 'table');
      expect(table).toBeDefined();

      // Check MVP row has green emoji indicator
      const mvpRow = table.content.find((row: any) =>
        row.content?.some((cell: any) =>
          cell.content?.some((para: any) =>
            para.content?.some(
              (textNode: any) =>
                textNode.type === 'text' && textNode.text?.includes('🟢')
            )
          )
        )
      );
      expect(mvpRow).toBeDefined();

      // Check CONDITIONAL row has yellow emoji indicator
      const conditionalRow = table.content.find((row: any) =>
        row.content?.some((cell: any) =>
          cell.content?.some((para: any) =>
            para.content?.some(
              (textNode: any) =>
                textNode.type === 'text' && textNode.text?.includes('🟡')
            )
          )
        )
      );
      expect(conditionalRow).toBeDefined();
    });
  });

  // T022: Unit test for buildKeyInsights() - all insight subsections
  describe('buildKeyInsights()', () => {
    it('should create all key insights subsections when data present', () => {
      const result = mapper.mapToADF(mockRelease);
      const { content } = result;

      // Find Key Insights heading
      const insightsHeading = content.find(
        (node: any) =>
          node.type === 'heading' &&
          node.attrs?.level === 2 &&
          node.content?.[0]?.text === 'Key Insights'
      );
      expect(insightsHeading).toBeDefined();

      // Check for subsections
      const headings = content.filter((node: any) => node.type === 'heading');
      const h3Headings = headings.filter((h: any) => h.attrs?.level === 3);

      expect(
        h3Headings.some((h: any) =>
          h.content?.[0]?.text?.includes('Fastest Path')
        )
      ).toBe(true);
      expect(
        h3Headings.some((h: any) =>
          h.content?.[0]?.text?.includes('Optional Enhancements')
        )
      ).toBe(true);
      expect(
        h3Headings.some((h: any) =>
          h.content?.[0]?.text?.includes('Critical Blockers')
        )
      ).toBe(true);
      expect(
        h3Headings.some((h: any) =>
          h.content?.[0]?.text?.includes('Decision Gates')
        )
      ).toBe(true);
    });
  });

  // T023: Unit test for buildDetailedReleases() - release iteration
  describe('buildDetailedReleases()', () => {
    it('should create detailed section for each release', () => {
      const result = mapper.mapToADF(mockRelease);
      const { content } = result;

      // Find Detailed Releases heading
      const detailedHeading = content.find(
        (node: any) =>
          node.type === 'heading' &&
          node.attrs?.level === 1 &&
          node.content?.[0]?.text === 'Detailed Releases'
      );
      expect(detailedHeading).toBeDefined();

      // Find release headings (H2)
      const releaseHeadings = content.filter(
        (node: any) =>
          node.type === 'heading' &&
          node.attrs?.level === 2 &&
          node.content?.[0]?.text?.startsWith('REL-')
      );
      expect(releaseHeadings.length).toBe(mockRelease.releases.length);
    });
  });

  // T024: Unit test for buildDetailedRelease() - single release with all fields
  describe('buildDetailedRelease()', () => {
    it('should render all sections for a complete release', () => {
      const result = mapper.mapToADF(mockRelease);
      const { content } = result;

      // Find release heading
      const releaseHeading = content.find(
        (node: any) =>
          node.type === 'heading' &&
          node.attrs?.level === 2 &&
          node.content?.[0]?.text === 'REL-001: Foundation'
      );
      expect(releaseHeading).toBeDefined();

      // Check for subsections
      const headings = content.filter((node: any) => node.type === 'heading');
      const h3Headings = headings.filter((h: any) => h.attrs?.level === 3);

      expect(
        h3Headings.some(
          (h: any) => h.content?.[0]?.text === 'Scoring Breakdown'
        )
      ).toBe(true);
      expect(
        h3Headings.some((h: any) => h.content?.[0]?.text === 'Scope')
      ).toBe(true);
      expect(
        h3Headings.some((h: any) => h.content?.[0]?.text === 'Validation')
      ).toBe(true);
      expect(
        h3Headings.some(
          (h: any) => h.content?.[0]?.text === 'Technical Surface'
        )
      ).toBe(true);
      expect(
        h3Headings.some((h: any) => h.content?.[0]?.text === 'Delivery')
      ).toBe(true);
      expect(
        h3Headings.some((h: any) => h.content?.[0]?.text === 'Dependencies')
      ).toBe(true);
    });
  });

  // T025: Unit test for optional fields handling
  describe('optional fields handling', () => {
    it('should only render sections when data is present', () => {
      const minimalRelease: StoredInitiativeRelease = {
        ...mockRelease,
        releases: [
          {
            release_id: 'REL-001',
            name: 'Minimal',
            category: 'MVP',
            priority_score: 9.5,
            value_summary: 'Minimal release',
            scope: {
              user_capabilities: ['Feature 1'],
            },
            validation: {
              hypothesis: 'Test hypothesis',
              metrics: [
                {
                  metric: 'Test metric',
                  target: '100%',
                  frequency: 'daily',
                },
              ],
            },
            // No scoring_breakdown, technical_surface, delivery, dependencies
          },
        ],
      };

      const result = mapper.mapToADF(minimalRelease);
      const { content } = result;

      const headings = content.filter((node: any) => node.type === 'heading');
      const h3Headings = headings.filter((h: any) => h.attrs?.level === 3);

      // Should NOT have optional sections
      expect(
        h3Headings.some(
          (h: any) => h.content?.[0]?.text === 'Scoring Breakdown'
        )
      ).toBe(false);
      expect(
        h3Headings.some(
          (h: any) => h.content?.[0]?.text === 'Technical Surface'
        )
      ).toBe(false);
      expect(
        h3Headings.some((h: any) => h.content?.[0]?.text === 'Delivery')
      ).toBe(false);
      expect(
        h3Headings.some((h: any) => h.content?.[0]?.text === 'Dependencies')
      ).toBe(false);

      // Should HAVE required sections
      expect(
        h3Headings.some((h: any) => h.content?.[0]?.text === 'Scope')
      ).toBe(true);
      expect(
        h3Headings.some((h: any) => h.content?.[0]?.text === 'Validation')
      ).toBe(true);
    });
  });

  // T026: Unit test for array rendering
  describe('array rendering', () => {
    it('should render arrays as bullet lists and tables appropriately', () => {
      const result = mapper.mapToADF(mockRelease);
      const { content } = result;

      // Find user_capabilities bullet list
      const bulletLists = content.filter(
        (node: any) => node.type === 'bulletList'
      );
      expect(bulletLists.length).toBeGreaterThan(0);

      // Find excluded_capabilities table
      const tables = content.filter((node: any) => node.type === 'table');
      expect(tables.length).toBeGreaterThan(0);
    });
  });

  // T042: Unit test for heading hierarchy (Navigation)
  describe('heading hierarchy', () => {
    it('should follow correct heading hierarchy for navigation', () => {
      const result = mapper.mapToADF(mockRelease);
      const { content } = result;

      const headings = content.filter((node: any) => node.type === 'heading');

      // Check H1 headings exist
      const h1Headings = headings.filter((h: any) => h.attrs?.level === 1);
      expect(h1Headings.length).toBeGreaterThanOrEqual(3); // Overview, Release Overview, Detailed Releases

      // Check H2 headings are under appropriate H1s
      const h2Headings = headings.filter((h: any) => h.attrs?.level === 2);
      expect(h2Headings.length).toBeGreaterThan(0);

      // Check H3 headings are under appropriate H2s
      const h3Headings = headings.filter((h: any) => h.attrs?.level === 3);
      expect(h3Headings.length).toBeGreaterThan(0);

      // Verify no skipped levels (e.g., H1 → H3 without H2)
      for (let i = 0; i < headings.length - 1; i++) {
        const currentLevel = headings[i].attrs?.level || 0;
        const nextLevel = headings[i + 1].attrs?.level || 0;
        const levelDiff = nextLevel - currentLevel;

        // Level can only increase by 1 or decrease by any amount
        if (levelDiff > 0) {
          expect(levelDiff).toBeLessThanOrEqual(1);
        }
      }
    });
  });

  // T043: Unit test for summary table positioning (Navigation)
  describe('summary table positioning', () => {
    it('should place summary table immediately after Release Overview heading', () => {
      const result = mapper.mapToADF(mockRelease);
      const { content } = result;

      // Find Release Overview heading
      const overviewIndex = content.findIndex(
        (node: any) =>
          node.type === 'heading' &&
          node.attrs?.level === 1 &&
          node.content?.[0]?.text === 'Release Overview'
      );
      expect(overviewIndex).toBeGreaterThan(-1);

      // Next node should be the summary table
      const nextNode = content[overviewIndex + 1];
      expect(nextNode?.type).toBe('table');
    });
  });

  // T044: Unit test for large document handling (50+ releases)
  describe('large document handling', () => {
    it('should handle 50+ releases without performance issues', () => {
      // Create a release with 50 releases
      const largeRelease: StoredInitiativeRelease = {
        ...mockRelease,
        metadata: {
          ...mockRelease.metadata,
          total_releases: 50,
        },
        release_overview: {
          summary_table: Array.from({ length: 50 }, (_, i) => ({
            release_id: `REL-${String(i + 1).padStart(3, '0')}`,
            name: `Release ${i + 1}`,
            sequence_number: i + 1,
            priority_score: 9.0 - i * 0.1,
            user_capability: `Capability ${i + 1}`,
            category: (i % 3 === 0
              ? 'MVP'
              : i % 3 === 1
              ? 'CONDITIONAL'
              : 'DEFER') as 'MVP' | 'CONDITIONAL' | 'DEFER',
            dependencies:
              i === 0 ? 'None' : `REL-${String(i).padStart(3, '0')}`,
          })),
          key_insights: mockRelease.release_overview.key_insights,
        },
        releases: Array.from({ length: 50 }, (_, i) => ({
          release_id: `REL-${String(i + 1).padStart(3, '0')}`,
          name: `Release ${i + 1}`,
          category: (i % 3 === 0
            ? 'MVP'
            : i % 3 === 1
            ? 'CONDITIONAL'
            : 'DEFER') as 'MVP' | 'CONDITIONAL' | 'DEFER',
          priority_score: 9.0 - i * 0.1,
          value_summary: `Value summary for release ${i + 1}`,
          scope: {
            user_capabilities: [`Capability ${i + 1}`],
          },
          validation: {
            hypothesis: `Hypothesis ${i + 1}`,
            metrics: [
              {
                metric: `Metric ${i + 1}`,
                target: '100%',
                frequency: 'daily',
              },
            ],
          },
        })),
      };

      const startTime = performance.now();
      const result = mapper.mapToADF(largeRelease);
      const endTime = performance.now();

      // Should complete in reasonable time (< 1 second)
      expect(endTime - startTime).toBeLessThan(1000);

      // Verify all releases are present
      const { content } = result;
      const releaseHeadings = content.filter(
        (node: any) =>
          node.type === 'heading' &&
          node.attrs?.level === 2 &&
          node.content?.[0]?.text?.startsWith('REL-')
      );
      expect(releaseHeadings.length).toBe(50);

      // Verify document is valid
      expect(result.version).toBe(1);
      expect(result.type).toBe('doc');
    });
  });
});
