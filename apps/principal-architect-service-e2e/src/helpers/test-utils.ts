import axios, { type AxiosInstance } from 'axios';

export interface TestContext {
  httpClient: AxiosInstance;
  baseURL: string;
  createdRequirementIds: string[];
}

export async function createTestClient(): Promise<TestContext> {
  // Connect to already running service
  const port = process.env.PORT || 3000;
  const baseURL = `http://localhost:${port}/api`;

  // Create HTTP client for making requests
  const httpClient = axios.create({
    baseURL,
    timeout: 10000,
    validateStatus: () => true, // Don't throw on HTTP error status codes
  });

  // Test if service is running by hitting health endpoint
  try {
    const healthResponse = await httpClient.get('/health');
    if (healthResponse.status !== 200) {
      throw new Error(
        `Service health check failed with status ${healthResponse.status}`
      );
    }
  } catch (error) {
    throw new Error(
      `Cannot connect to principal-architect-service at ${baseURL}. ` +
        `Please ensure the service is running with: MONGODB_URI="mongodb://localhost:27017/principal-architect-service-e2e-test" npx nx serve principal-architect-service\n` +
        `Original error: ${(error as Error).message}`
    );
  }

  return { httpClient, baseURL, createdRequirementIds: [] };
}

export async function cleanupTestClient(context: TestContext): Promise<void> {
  // Note: Service doesn't have DELETE endpoint, but test data is isolated in test database
  // This is acceptable for e2e testing as test database can be reset between test runs
  if (context.createdRequirementIds.length > 0) {
    console.log(
      `Note: Created ${context.createdRequirementIds.length} test requirements in test database`
    );
    console.log(
      'Test data will remain in database for manual inspection if needed'
    );
    console.log(
      'Test database can be reset with: mongo principal-architect-service-e2e-test --eval "db.dropDatabase()"'
    );
  }
}

export function trackCreatedRequirement(
  context: TestContext,
  id: string
): void {
  context.createdRequirementIds.push(id);
}

export const createValidTechnicalRequirement = () => {
  const timestamp = Date.now();
  const randomNum = Math.floor(Math.random() * 1000);

  return {
    metadata: {
      feature: `e2e-testing-${timestamp}-${randomNum}`,
      purpose:
        'End-to-end testing for API validation and functionality verification',
      status: 'Draft', // Valid enum: Draft, Review, Approved, Final
      created: new Date().toISOString().split('T')[0], // YYYY-MM-DD format
    },
    basicInfo: {
      description: `A comprehensive test requirement for end-to-end testing validation of the technical requirements API - ${timestamp}`,
      priority: 'High', // Valid enum: Low, Medium, High, Critical
      tags: ['test', 'e2e', 'api'],
    },
  };
};
