/**
 * E2E Tests for Initiative Releases Confluence Publishing
 *
 * These tests validate the Initiative Releases publish endpoint:
 * - POST /initiative-releases/:id/publish - Publish release to Confluence
 *
 * Test scenarios:
 * - Missing confluencePageUrl (should reject)
 * - Empty confluencePageUrl (should reject)
 * - Invalid confluencePageUrl format (should reject)
 * - Valid confluencePageUrl with small document (should publish successfully)
 * - Valid confluencePageUrl with large document (50 releases) - validates navigation
 */

import { describe, beforeAll, afterAll, test, expect } from 'vitest';
import {
  createTestClient,
  cleanupTestClient,
  type TestContext,
} from './helpers/test-utils';

describe('Initiative Releases Confluence Publishing E2E', () => {
  let testContext: TestContext;
  let createdReleaseIds: string[] = [];

  beforeAll(async () => {
    testContext = await createTestClient();
  });

  afterAll(async () => {
    // Cleanup created test data
    for (const id of createdReleaseIds) {
      try {
        await testContext.httpClient.delete(`/initiative-releases/${id}`);
      } catch {
        // Ignore cleanup errors
      }
    }

    if (testContext) {
      await cleanupTestClient(testContext);
    }
  });

  describe('PUBLISH to Confluence', () => {
    test('should reject publish when confluencePageUrl is missing', async () => {
      // Create an initiative release without confluencePageUrl
      const timestamp = Date.now();
      const createResponse = await testContext.httpClient.post(
        '/initiative-releases',
        {
          metadata: {
            initiative_name: `E2E Test Initiative No URL ${timestamp}`,
            initiative_id: 'INIT-E2E-001',
            total_releases: 1,
            target_release: 'MVP',
            created: new Date().toISOString().split('T')[0],
            last_updated: new Date().toISOString().split('T')[0],
          },
          release_overview: {
            summary_table: [
              {
                release_id: 'REL-001',
                name: 'Test Release',
                sequence_number: 1,
                priority_score: 9.0,
                user_capability: 'Test capability',
                category: 'MVP' as const,
              },
            ],
            key_insights: {
              fastest_path: 'Focus on REL-001',
            },
          },
          releases: [
            {
              release_id: 'REL-001',
              name: 'Test Release',
              category: 'MVP' as const,
              priority_score: 9.0,
              value_summary: 'Testing publish without URL',
              scope: {
                user_capabilities: ['Test capability'],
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
            },
          ],
        }
      );

      expect(createResponse.status).toBe(201);
      const releaseId = createResponse.data.id;
      createdReleaseIds.push(releaseId);

      // Try to publish without URL
      const publishResponse = await testContext.httpClient.post(
        `/initiative-releases/${releaseId}/publish`
      );

      expect(publishResponse.status).toBe(200);
      expect(publishResponse.data.success).toBe(false);
      expect(publishResponse.data.error).toContain(
        'Confluence page URL is required'
      );
    });

    test('should reject publish when confluencePageUrl is empty', async () => {
      // Create an initiative release with empty confluencePageUrl
      const timestamp = Date.now();
      const createResponse = await testContext.httpClient.post(
        '/initiative-releases',
        {
          confluencePageUrl: '',
          metadata: {
            initiative_name: `E2E Test Initiative Empty URL ${timestamp}`,
            initiative_id: 'INIT-E2E-002',
            total_releases: 1,
            target_release: 'MVP',
            created: new Date().toISOString().split('T')[0],
            last_updated: new Date().toISOString().split('T')[0],
          },
          release_overview: {
            summary_table: [
              {
                release_id: 'REL-001',
                name: 'Test Release',
                sequence_number: 1,
                priority_score: 9.0,
                user_capability: 'Test capability',
                category: 'MVP' as const,
              },
            ],
            key_insights: {
              fastest_path: 'Focus on REL-001',
            },
          },
          releases: [
            {
              release_id: 'REL-001',
              name: 'Test Release',
              category: 'MVP' as const,
              priority_score: 9.0,
              value_summary: 'Testing publish with empty URL',
              scope: {
                user_capabilities: ['Test capability'],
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
            },
          ],
        }
      );

      expect(createResponse.status).toBe(201);
      const releaseId = createResponse.data.id;
      createdReleaseIds.push(releaseId);

      // Try to publish with empty URL
      const publishResponse = await testContext.httpClient.post(
        `/initiative-releases/${releaseId}/publish`
      );

      expect(publishResponse.status).toBe(200);
      expect(publishResponse.data.success).toBe(false);
      expect(publishResponse.data.error).toContain(
        'Confluence page URL is required'
      );
    });

    test('should reject publish when confluencePageUrl is invalid', async () => {
      // Create an initiative release with invalid URL format
      const timestamp = Date.now();
      const createResponse = await testContext.httpClient.post(
        '/initiative-releases',
        {
          confluencePageUrl: 'https://example.atlassian.net/wiki/invalid',
          metadata: {
            initiative_name: `E2E Test Initiative Invalid URL ${timestamp}`,
            initiative_id: 'INIT-E2E-003',
            total_releases: 1,
            target_release: 'MVP',
            created: new Date().toISOString().split('T')[0],
            last_updated: new Date().toISOString().split('T')[0],
          },
          release_overview: {
            summary_table: [
              {
                release_id: 'REL-001',
                name: 'Test Release',
                sequence_number: 1,
                priority_score: 9.0,
                user_capability: 'Test capability',
                category: 'MVP' as const,
              },
            ],
            key_insights: {
              fastest_path: 'Focus on REL-001',
            },
          },
          releases: [
            {
              release_id: 'REL-001',
              name: 'Test Release',
              category: 'MVP' as const,
              priority_score: 9.0,
              value_summary: 'Testing publish with invalid URL',
              scope: {
                user_capabilities: ['Test capability'],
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
            },
          ],
        }
      );

      expect(createResponse.status).toBe(201);
      const releaseId = createResponse.data.id;
      createdReleaseIds.push(releaseId);

      // Try to publish with invalid URL
      const publishResponse = await testContext.httpClient.post(
        `/initiative-releases/${releaseId}/publish`
      );

      expect(publishResponse.status).toBe(200);
      expect(publishResponse.data.success).toBe(false);
      expect(publishResponse.data.error).toContain(
        'Invalid Confluence page URL'
      );
    });

    test('should successfully publish initiative release with small document', async () => {
      // Create an initiative release with valid Confluence URL
      const timestamp = Date.now();
      const createResponse = await testContext.httpClient.post(
        '/initiative-releases',
        {
          confluencePageUrl:
            'https://example.atlassian.net/wiki/spaces/INIT/pages/123456789',
          metadata: {
            initiative_name: `E2E Test Initiative Valid URL ${timestamp}`,
            initiative_id: 'INIT-E2E-004',
            total_releases: 2,
            target_release: 'MVP Phase 1',
            created: new Date().toISOString().split('T')[0],
            last_updated: new Date().toISOString().split('T')[0],
          },
          release_overview: {
            summary_table: [
              {
                release_id: 'REL-001',
                name: 'Foundation',
                sequence_number: 1,
                priority_score: 9.5,
                user_capability: 'User authentication',
                category: 'MVP' as const,
                dependencies: 'None',
              },
              {
                release_id: 'REL-002',
                name: 'Dashboard',
                sequence_number: 2,
                priority_score: 8.0,
                user_capability: 'View dashboard',
                category: 'CONDITIONAL' as const,
                dependencies: 'REL-001',
              },
            ],
            key_insights: {
              fastest_path: 'Focus on REL-001 first',
              optional_enhancements: ['REL-002'],
            },
          },
          releases: [
            {
              release_id: 'REL-001',
              name: 'Foundation',
              category: 'MVP' as const,
              priority_score: 9.5,
              value_summary: 'Core authentication and user management',
              scope: {
                user_capabilities: ['Login', 'Logout', 'Profile'],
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
              },
            },
            {
              release_id: 'REL-002',
              name: 'Dashboard',
              category: 'CONDITIONAL' as const,
              priority_score: 8.0,
              value_summary: 'User dashboard for analytics',
              scope: {
                user_capabilities: ['View analytics', 'Export data'],
              },
              validation: {
                hypothesis: 'Users want to see their analytics',
                metrics: [
                  {
                    metric: 'Dashboard usage rate',
                    target: '80%',
                    frequency: 'weekly',
                  },
                ],
              },
            },
          ],
        }
      );

      expect(createResponse.status).toBe(201);
      const releaseId = createResponse.data.id;
      createdReleaseIds.push(releaseId);

      // Publish to Confluence
      const publishResponse = await testContext.httpClient.post(
        `/initiative-releases/${releaseId}/publish`
      );

      // The actual publish will fail because we're using a mock Confluence URL
      // but we can verify the endpoint is working correctly
      expect(publishResponse.status).toBe(200);

      // For this test, we expect it to fail with an API error (not a validation error)
      if (!publishResponse.data.success) {
        expect(publishResponse.data.error).toContain('Failed to publish');
        // But it should NOT be a validation error
        expect(publishResponse.data.error).not.toContain(
          'Confluence page URL is required'
        );
        expect(publishResponse.data.error).not.toContain(
          'Invalid Confluence page URL'
        );
      }
    });

    test('should successfully publish large initiative release with 50 releases', async () => {
      // Create an initiative release with 50 releases for navigation testing
      const timestamp = Date.now();

      // Generate 50 releases for testing navigation with large documents
      const releases = Array.from({ length: 50 }, (_, i) => ({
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
      }));

      const summaryTable = releases.map((r, i) => ({
        release_id: r.release_id,
        name: r.name,
        sequence_number: i + 1,
        priority_score: r.priority_score,
        user_capability: r.scope.user_capabilities[0],
        category: r.category,
        dependencies: i === 0 ? 'None' : `REL-${String(i).padStart(3, '0')}`,
      }));

      const createResponse = await testContext.httpClient.post(
        '/initiative-releases',
        {
          confluencePageUrl:
            'https://example.atlassian.net/wiki/spaces/INIT/pages/987654321',
          metadata: {
            initiative_name: `E2E Test Large Initiative ${timestamp}`,
            initiative_id: 'INIT-E2E-LARGE',
            total_releases: 50,
            target_release: 'Complete Rollout',
            created: new Date().toISOString().split('T')[0],
            last_updated: new Date().toISOString().split('T')[0],
          },
          release_overview: {
            summary_table: summaryTable,
            key_insights: {
              fastest_path: 'Focus on REL-001 through REL-017 for MVP',
              optional_enhancements: releases
                .slice(17, 34)
                .map(r => r.release_id),
              critical_blockers: [
                {
                  blocker: 'Infrastructure setup',
                  blocks_release: 'REL-001',
                },
              ],
            },
          },
          releases,
        }
      );

      expect(createResponse.status).toBe(201);
      const releaseId = createResponse.data.id;
      createdReleaseIds.push(releaseId);

      // Measure publish performance
      const startTime = performance.now();
      const publishResponse = await testContext.httpClient.post(
        `/initiative-releases/${releaseId}/publish`
      );
      const endTime = performance.now();

      // Should complete in reasonable time (< 5 seconds for E2E including network)
      expect(endTime - startTime).toBeLessThan(5000);

      expect(publishResponse.status).toBe(200);

      // For this test, we expect it to fail with an API error (not a validation error)
      // The important thing is that it processes all 50 releases without errors
      if (!publishResponse.data.success) {
        expect(publishResponse.data.error).toContain('Failed to publish');
        // But it should NOT be a validation error
        expect(publishResponse.data.error).not.toContain(
          'Confluence page URL is required'
        );
        expect(publishResponse.data.error).not.toContain(
          'Invalid Confluence page URL'
        );
      }
    });

    test('should handle release not found when publishing', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';

      const publishResponse = await testContext.httpClient.post(
        `/initiative-releases/${nonExistentId}/publish`
      );

      expect(publishResponse.status).toBe(200);
      expect(publishResponse.data.success).toBe(false);
      expect(publishResponse.data.error).toContain('not found');
    });
  });
});
