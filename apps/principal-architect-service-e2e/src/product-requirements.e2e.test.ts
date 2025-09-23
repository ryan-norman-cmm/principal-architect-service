import axios from 'axios';
import { configService } from '@principal-architect-service/config';

const API_BASE_URL = configService.get('API_URL');

describe('Product Requirements API E2E Tests', () => {
  let createdProductRequirementId: string;

  beforeAll(async () => {
    // Wait for the API to be available
    let retries = 10;
    while (retries > 0) {
      try {
        await axios.get(`${API_BASE_URL}/health`);
        break;
      } catch (error) {
        retries--;
        if (retries === 0) throw error;
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
  });

  afterEach(async () => {
    // Clean up created product requirement
    if (createdProductRequirementId) {
      try {
        await axios.delete(
          `${API_BASE_URL}/product-requirements/${createdProductRequirementId}`
        );
        createdProductRequirementId = '';
      } catch {
        // Ignore errors during cleanup
      }
    }
  });

  describe('POST /api/product-requirements', () => {
    it('should create a new product requirement with complete data', async () => {
      const productRequirementData = {
        metadata: {
          productName: 'E2E Test Product',
          purpose:
            'End-to-end testing of product requirements creation functionality',
          status: 'Draft',
          owner: 'E2E Test Owner',
        },
        productDefinition: {
          problemStatement:
            'End-to-end testing requires comprehensive validation of product requirements creation and management functionality',
          solutionOverview:
            'This product requirement defines the scope for testing product requirements CRUD operations through automated e2e testing',
          targetUsers: ['Developers', 'QA Engineers', 'Product Managers'],
          valueProposition:
            'Ensures reliable and robust product requirements management system',
        },
        userStories: {
          epics: [
            {
              title: 'Product Requirements Management',
              description:
                'As a product manager, I want to manage product requirements efficiently',
              userStories: [
                'As a product manager, I can create new product requirements',
                'As a product manager, I can view existing product requirements',
              ],
            },
          ],
          acceptanceCriteria: [
            'Product requirement creation returns 201 status with generated ID',
            'Product requirement retrieval returns complete document data',
          ],
        },
        businessRequirements: {
          businessGoals: [
            'Improve product planning efficiency',
            'Enhance stakeholder communication',
          ],
          successMetrics: [
            {
              metric: 'Requirements processing time',
              target: '< 5 minutes',
              timeframe: '1 quarter',
            },
          ],
          constraints: [
            'Must integrate with existing project management tools',
          ],
        },
      };

      const response = await axios.post(
        `${API_BASE_URL}/product-requirements`,
        productRequirementData
      );

      expect(response.status).toBe(201);
      expect(response.data).toHaveProperty('id');
      expect(response.data.metadata.productName).toBe('E2E Test Product');
      expect(response.data.productDefinition.problemStatement).toBe(
        productRequirementData.productDefinition.problemStatement
      );
      expect(response.data.userStories.epics).toHaveLength(1);
      expect(response.data.businessRequirements.businessGoals).toHaveLength(2);

      createdProductRequirementId = response.data.id;
    });

    it('should create a product requirement with minimal required data', async () => {
      const minimalData = {
        metadata: {
          productName: 'Minimal Test Product',
          purpose: 'Testing minimal product requirements creation',
          status: 'Draft',
          owner: 'Test Owner',
        },
        productDefinition: {
          problemStatement:
            'This is a minimal test problem statement for validation',
          solutionOverview:
            'This is a minimal test solution overview for validation',
          targetUsers: ['Test Users'],
        },
      };

      const response = await axios.post(
        `${API_BASE_URL}/product-requirements`,
        minimalData
      );

      expect(response.status).toBe(201);
      expect(response.data).toHaveProperty('id');
      expect(response.data.metadata.productName).toBe('Minimal Test Product');

      createdProductRequirementId = response.data.id;
    });

    it('should reject invalid product requirement data with validation errors', async () => {
      const invalidData = {
        metadata: {
          productName: '', // Too short
          purpose: 'Short', // Too short
          status: 'InvalidStatus', // Invalid enum value
          owner: 'O', // Too short
        },
        productDefinition: {
          problemStatement: 'Short', // Too short
          solutionOverview: 'Short', // Too short
          targetUsers: [], // Empty array
        },
      };

      try {
        await axios.post(`${API_BASE_URL}/product-requirements`, invalidData);
        fail('Expected validation error');
      } catch (error) {
        expect(error.response.status).toBe(400);
        expect(error.response.data).toHaveProperty('details');
        expect(Array.isArray(error.response.data.details)).toBe(true);
        expect(error.response.data.details.length).toBeGreaterThan(0);
      }
    });

    it('should reject product requirement with missing required fields', async () => {
      const incompleteData = {
        metadata: {
          productName: 'Test Product',
          // Missing required fields: purpose, status, owner
        },
        // Missing required productDefinition
      };

      try {
        await axios.post(
          `${API_BASE_URL}/product-requirements`,
          incompleteData
        );
        fail('Expected validation error');
      } catch (error) {
        expect(error.response.status).toBe(400);
        expect(error.response.data).toHaveProperty('details');
      }
    });
  });

  describe('GET /api/product-requirements/:id', () => {
    beforeEach(async () => {
      // Create a product requirement for testing
      const productRequirementData = {
        metadata: {
          productName: 'Test Product for Retrieval',
          purpose: 'Testing product requirements retrieval functionality',
          status: 'Draft',
          owner: 'Test Owner',
        },
        productDefinition: {
          problemStatement:
            'This product requirement is created for testing retrieval functionality',
          solutionOverview:
            'This solution provides comprehensive testing of retrieval operations',
          targetUsers: ['Test Users', 'QA Engineers'],
        },
      };

      const response = await axios.post(
        `${API_BASE_URL}/product-requirements`,
        productRequirementData
      );
      createdProductRequirementId = response.data.id;
    });

    it('should retrieve an existing product requirement', async () => {
      const response = await axios.get(
        `${API_BASE_URL}/product-requirements/${createdProductRequirementId}`
      );

      expect(response.status).toBe(200);
      expect(response.data.id).toBe(createdProductRequirementId);
      expect(response.data.metadata.productName).toBe(
        'Test Product for Retrieval'
      );
      expect(response.data.productDefinition.targetUsers).toEqual([
        'Test Users',
        'QA Engineers',
      ]);
    });

    it('should return 404 for non-existent product requirement', async () => {
      try {
        await axios.get(`${API_BASE_URL}/product-requirements/non-existent-id`);
        fail('Expected 404 error');
      } catch (error) {
        expect(error.response.status).toBe(404);
        expect(error.response.data.message).toContain('not found');
      }
    });
  });

  describe('PATCH /api/product-requirements/:id', () => {
    beforeEach(async () => {
      // Create a product requirement for testing updates
      const productRequirementData = {
        metadata: {
          productName: 'Test Product for Update',
          purpose: 'Testing product requirements update functionality',
          status: 'Draft',
          owner: 'Test Owner',
        },
        productDefinition: {
          problemStatement:
            'This product requirement is created for testing update functionality',
          solutionOverview:
            'This solution provides comprehensive testing of update operations',
          targetUsers: ['Original Users'],
        },
      };

      const response = await axios.post(
        `${API_BASE_URL}/product-requirements`,
        productRequirementData
      );
      createdProductRequirementId = response.data.id;
    });

    it('should update an existing product requirement', async () => {
      const updateData = {
        metadata: {
          productName: 'Updated Test Product',
          status: 'Review',
        },
        productDefinition: {
          targetUsers: ['Updated Users', 'New Users'],
        },
      };

      const response = await axios.patch(
        `${API_BASE_URL}/product-requirements/${createdProductRequirementId}`,
        updateData
      );

      expect(response.status).toBe(200);
      expect(response.data.id).toBe(createdProductRequirementId);
      expect(response.data.metadata.productName).toBe('Updated Test Product');
      expect(response.data.metadata.status).toBe('Review');
      expect(response.data.productDefinition.targetUsers).toEqual([
        'Updated Users',
        'New Users',
      ]);

      // Ensure lastModified was updated
      expect(response.data.metadata.lastModified).toBeDefined();
    });

    it('should return 404 for updating non-existent product requirement', async () => {
      const updateData = {
        metadata: {
          productName: 'Updated Product',
        },
      };

      try {
        await axios.patch(
          `${API_BASE_URL}/product-requirements/non-existent-id`,
          updateData
        );
        fail('Expected 404 error');
      } catch (error) {
        expect(error.response.status).toBe(404);
        expect(error.response.data.message).toContain('not found');
      }
    });
  });

  describe('DELETE /api/product-requirements/:id', () => {
    beforeEach(async () => {
      // Create a product requirement for testing deletion
      const productRequirementData = {
        metadata: {
          productName: 'Test Product for Deletion',
          purpose: 'Testing product requirements deletion functionality',
          status: 'Draft',
          owner: 'Test Owner',
        },
        productDefinition: {
          problemStatement:
            'This product requirement is created for testing deletion functionality',
          solutionOverview:
            'This solution provides comprehensive testing of deletion operations',
          targetUsers: ['Test Users'],
        },
      };

      const response = await axios.post(
        `${API_BASE_URL}/product-requirements`,
        productRequirementData
      );
      createdProductRequirementId = response.data.id;
    });

    it('should delete an existing product requirement', async () => {
      const response = await axios.delete(
        `${API_BASE_URL}/product-requirements/${createdProductRequirementId}`
      );

      expect(response.status).toBe(204);

      // Verify the product requirement is actually deleted
      try {
        await axios.get(
          `${API_BASE_URL}/product-requirements/${createdProductRequirementId}`
        );
        fail('Expected 404 error after deletion');
      } catch (error: any) {
        expect(error.response.status).toBe(404);
      }

      // Clear the ID so cleanup doesn't try to delete again
      createdProductRequirementId = '';
    });

    it('should return 404 for deleting non-existent product requirement', async () => {
      try {
        await axios.delete(
          `${API_BASE_URL}/product-requirements/non-existent-id`
        );
        fail('Expected 404 error');
      } catch (error: any) {
        expect(error.response.status).toBe(404);
        expect(error.response.data.message).toContain('not found');
      }
    });
  });

  describe('GET /api/product-requirements', () => {
    let productRequirementIds: string[] = [];

    beforeEach(async () => {
      // Create multiple product requirements for testing list functionality
      const productRequirements = [
        {
          metadata: {
            productName: 'First Test Product',
            purpose: 'First product requirement for list testing',
            status: 'Draft',
            owner: 'Test Owner 1',
          },
          productDefinition: {
            problemStatement:
              'First problem statement for comprehensive list testing',
            solutionOverview:
              'First solution overview for comprehensive list testing',
            targetUsers: ['First Users'],
          },
        },
        {
          metadata: {
            productName: 'Second Test Product',
            purpose: 'Second product requirement for list testing',
            status: 'Review',
            owner: 'Test Owner 2',
          },
          productDefinition: {
            problemStatement:
              'Second problem statement for comprehensive list testing',
            solutionOverview:
              'Second solution overview for comprehensive list testing',
            targetUsers: ['Second Users'],
          },
        },
      ];

      for (const productRequirement of productRequirements) {
        const response = await axios.post(
          `${API_BASE_URL}/product-requirements`,
          productRequirement
        );
        productRequirementIds.push(response.data.id);
      }
    });

    afterEach(async () => {
      // Clean up created product requirements
      for (const id of productRequirementIds) {
        try {
          await axios.delete(`${API_BASE_URL}/product-requirements/${id}`);
        } catch {
          // Ignore errors during cleanup
        }
      }
      productRequirementIds = [];
    });

    it('should retrieve all product requirements', async () => {
      const response = await axios.get(`${API_BASE_URL}/product-requirements`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      expect(response.data.length).toBeGreaterThanOrEqual(2);

      // Check that our test product requirements are included
      const productNames = response.data.map(
        (pr: any) => pr.metadata.productName
      );
      expect(productNames).toContain('First Test Product');
      expect(productNames).toContain('Second Test Product');
    });
  });
});
