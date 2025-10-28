/**
 * Performance Tests for Technology Selections Search
 *
 * These tests validate search performance with large datasets (1000+ records)
 * to ensure the application can handle production-scale data volumes.
 */

import { describe, beforeAll, afterAll, test, expect } from 'vitest';
import {
  createTestClient,
  cleanupTestClient,
  type TestContext,
} from './helpers/test-utils';

describe('Technology Selections Performance', () => {
  let testContext: TestContext;
  let createdSelectionIds: string[] = [];

  const categories = ['framework', 'library', 'tool', 'database', 'platform'];
  const frameworks = [
    'React',
    'Vue',
    'Angular',
    'Svelte',
    'Next.js',
    'Nuxt',
    'Remix',
    'SolidJS',
  ];
  const libraries = [
    'Lodash',
    'Axios',
    'Moment',
    'Chart.js',
    'D3',
    'Three.js',
    'RxJS',
    'Ramda',
  ];
  const tools = [
    'Webpack',
    'Vite',
    'Rollup',
    'Parcel',
    'ESBuild',
    'Turbopack',
    'Gulp',
    'Grunt',
  ];

  beforeAll(async () => {
    testContext = await createTestClient();
    console.log('Creating 1000+ test records for performance testing...');

    // Create 1000+ technology selections
    const batchSize = 100;
    const totalRecords = 1000;

    for (let batch = 0; batch < totalRecords / batchSize; batch++) {
      const promises = [];

      for (let i = 0; i < batchSize; i++) {
        const recordNum = batch * batchSize + i;
        const categoryIndex = recordNum % categories.length;
        const category = categories[categoryIndex];

        let name: string;
        let rationale: string;

        // Vary the names and rationales based on category
        if (category === 'framework') {
          name = `${frameworks[recordNum % frameworks.length]} ${Math.floor(
            recordNum / frameworks.length
          )}`;
          rationale = `A modern JavaScript framework for building user interfaces with excellent performance and developer experience. Record ${recordNum}.`;
        } else if (category === 'library') {
          name = `${libraries[recordNum % libraries.length]} ${Math.floor(
            recordNum / libraries.length
          )}`;
          rationale = `Utility library providing essential functionality for JavaScript development. Widely adopted in the community. Record ${recordNum}.`;
        } else if (category === 'tool') {
          name = `${tools[recordNum % tools.length]} ${Math.floor(
            recordNum / tools.length
          )}`;
          rationale = `Build tool for bundling and optimizing JavaScript applications. Fast and reliable. Record ${recordNum}.`;
        } else if (category === 'database') {
          name = `Database System ${recordNum}`;
          rationale = `Scalable database solution with ACID compliance and strong consistency guarantees. Record ${recordNum}.`;
        } else {
          name = `Cloud Platform ${recordNum}`;
          rationale = `Cloud computing platform offering infrastructure, platform, and software services. Record ${recordNum}.`;
        }

        const selection = {
          category,
          name,
          version: `${1 + (recordNum % 10)}.${recordNum % 100}.0`,
          rationale,
          decisionDate: '2025-01-15',
          alternatives: [],
          references: [],
        };

        promises.push(
          testContext.httpClient
            .post('/technology-selections', selection)
            .then(response => {
              if (response.status === 201 && response.data?.id) {
                createdSelectionIds.push(response.data.id);
              }
            })
            .catch(error => {
              console.error(`Failed to create record ${recordNum}:`, error);
            })
        );
      }

      await Promise.all(promises);
      console.log(
        `Created batch ${batch + 1}/${totalRecords / batchSize} (${
          createdSelectionIds.length
        } records)`
      );
    }

    console.log(`Created ${createdSelectionIds.length} test records`);
  });

  afterAll(async () => {
    console.log('Cleaning up test data...');

    // Delete in batches to avoid overwhelming the server
    const batchSize = 50;
    for (let i = 0; i < createdSelectionIds.length; i += batchSize) {
      const batch = createdSelectionIds.slice(i, i + batchSize);
      await Promise.all(
        batch.map(id =>
          testContext.httpClient
            .delete(`/technology-selections/${id}`)
            .catch(() => {
              // Ignore cleanup errors
            })
        )
      );
      console.log(`Deleted batch ${i / batchSize + 1} of test records`);
    }

    if (testContext) {
      await cleanupTestClient(testContext);
    }
  });

  describe('Search Performance', () => {
    test('should search through 1000+ records in reasonable time (< 1s)', async () => {
      const startTime = performance.now();

      const response = await testContext.httpClient.get(
        '/technology-selections/search?keyword=framework'
      );

      const endTime = performance.now();
      const duration = endTime - startTime;

      console.log(`Search completed in ${duration.toFixed(2)}ms`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      expect(response.data.length).toBeGreaterThan(0);

      // Search should complete in under 1 second
      expect(duration).toBeLessThan(1000);
    });

    test('should search with relevance ranking in reasonable time (< 2s)', async () => {
      const startTime = performance.now();

      const response = await testContext.httpClient.get(
        '/technology-selections/search?keyword=JavaScript&withRelevance=true'
      );

      const endTime = performance.now();
      const duration = endTime - startTime;

      console.log(
        `Relevance search completed in ${duration.toFixed(2)}ms with ${
          response.data.length
        } results`
      );

      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);

      // Verify relevance format
      if (response.data.length > 0) {
        expect(response.data[0].selection).toBeDefined();
        expect(response.data[0].relevanceScore).toBeDefined();

        // Results should be sorted by relevance
        for (let i = 0; i < response.data.length - 1; i++) {
          expect(response.data[i].relevanceScore).toBeGreaterThanOrEqual(
            response.data[i + 1].relevanceScore
          );
        }
      }

      // Relevance search should complete in under 2 seconds
      expect(duration).toBeLessThan(2000);
    });

    test('should list all records with pagination performance', async () => {
      const startTime = performance.now();

      const response = await testContext.httpClient.get(
        '/technology-selections'
      );

      const endTime = performance.now();
      const duration = endTime - startTime;

      console.log(
        `List all completed in ${duration.toFixed(2)}ms with ${
          response.data.length
        } records`
      );

      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      expect(response.data.length).toBeGreaterThanOrEqual(1000);

      // List all should complete in under 2 seconds
      expect(duration).toBeLessThan(2000);
    });

    test('should filter by category with good performance', async () => {
      const startTime = performance.now();

      const response = await testContext.httpClient.get(
        '/technology-selections/category/framework'
      );

      const endTime = performance.now();
      const duration = endTime - startTime;

      console.log(
        `Category filter completed in ${duration.toFixed(2)}ms with ${
          response.data.length
        } results`
      );

      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      expect(response.data.length).toBeGreaterThan(0);

      // All results should have the correct category
      response.data.forEach((selection: any) => {
        expect(selection.category).toBe('framework');
      });

      // Category filter should complete in under 1 second
      expect(duration).toBeLessThan(1000);
    });

    test('should handle specific keyword searches efficiently', async () => {
      const keywords = ['React', 'Webpack', 'Database', 'Cloud'];

      for (const keyword of keywords) {
        const startTime = performance.now();

        const response = await testContext.httpClient.get(
          `/technology-selections/search?keyword=${keyword}`
        );

        const endTime = performance.now();
        const duration = endTime - startTime;

        console.log(
          `Search for "${keyword}" completed in ${duration.toFixed(2)}ms with ${
            response.data.length
          } results`
        );

        expect(response.status).toBe(200);
        expect(Array.isArray(response.data)).toBe(true);

        // Each search should complete in under 500ms
        expect(duration).toBeLessThan(500);
      }
    });
  });

  describe('Data Integrity at Scale', () => {
    test('should retrieve a specific record correctly', async () => {
      // Pick a random ID from the created records
      const randomId =
        createdSelectionIds[
          Math.floor(Math.random() * createdSelectionIds.length)
        ];

      const response = await testContext.httpClient.get(
        `/technology-selections/${randomId}`
      );

      expect(response.status).toBe(200);
      expect(response.data.id).toBe(randomId);
      expect(response.data.name).toBeDefined();
      expect(response.data.category).toBeDefined();
    });

    test('should update a record correctly in large dataset', async () => {
      const randomId =
        createdSelectionIds[
          Math.floor(Math.random() * createdSelectionIds.length)
        ];

      const updateData = {
        rationale: 'Updated rationale for performance testing purposes',
      };

      const updateResponse = await testContext.httpClient.patch(
        `/technology-selections/${randomId}`,
        updateData
      );

      expect(updateResponse.status).toBe(200);
      expect(updateResponse.data.rationale).toBe(updateData.rationale);

      // Verify update persisted
      const getResponse = await testContext.httpClient.get(
        `/technology-selections/${randomId}`
      );
      expect(getResponse.data.rationale).toBe(updateData.rationale);
    });
  });
});
