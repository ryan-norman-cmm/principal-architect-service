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

export const createComplexTechnicalRequirement = () => {
  const timestamp = Date.now();
  const randomNum = Math.floor(Math.random() * 1000);

  return {
    metadata: {
      feature: `complex-e2e-testing-${timestamp}-${randomNum}`,
      purpose:
        'Comprehensive end-to-end testing for complex technical requirements schema validation',
      status: 'Draft',
      created: new Date().toISOString().split('T')[0],
      targetRelease: 'v2.0.0',
      technicalLead: 'Test Engineer',
      productManager: 'Test PM',
    },
    basicInfo: {
      description: `A comprehensive test requirement with complex schema validation including all enterprise features - ${timestamp}`,
      priority: 'High',
      tags: ['test', 'e2e', 'complex', 'enterprise'],
    },
    assumptions: [
      'OAuth2 authentication is properly configured',
      'FHIR server endpoints are available and accessible',
      'Database performance meets SLA requirements',
    ],
    problemSolutionContext: {
      businessProblem:
        'Healthcare providers need streamlined access to patient medication management with automated prior authorization workflows',
      highLevelTechnicalApproach:
        'Implement FHIR-based integration with automated workflow orchestration using BPM engine and DMN decision tables',
      keyTechnicalChallenges:
        'Complex integration patterns, real-time event processing, and maintaining data consistency across distributed systems',
      solutionArchitecture:
        'Microservices architecture with event-driven communication, FHIR REST APIs, and centralized workflow orchestration',
    },
    securityAuthentication: {
      oauth2Scopes: [
        {
          scope: 'patient/Patient.read',
          purpose: 'Read patient demographic and clinical data',
          userRoles: ['Provider', 'Care Coordinator'],
        },
        {
          scope: 'user/PriorAuth.write',
          purpose: 'Create and update prior authorization requests',
          userRoles: ['Provider'],
        },
      ],
      roleBasedAccessControls: [
        {
          userRole: 'Provider',
          controlName: 'Patient Data Access',
          dataResource: 'Patient',
          accessLevel: 'Read',
          contextRestrictions: 'Own patients only',
          requiredScope: 'patient/Patient.read',
        },
      ],
    },
    serviceDependencies: {
      internalServices: [
        {
          service: 'Patient Service',
          fhirEndpoint: 'GET /fhir/Patient?name=Smith',
          purpose: 'Retrieve patient demographic information for authorization',
        },
      ],
      externalIntegrations: {
        outgoingEndpoints: [
          {
            system: 'Prior Auth System',
            endpoint: 'initiate_prior_authorization',
            type: 'External',
            apiType: 'REST',
            authentication: 'OAuth2 Bearer Token',
            purpose: 'Submit prior authorization requests to external payer',
          },
        ],
        incomingEndpoints: [
          {
            system: 'Payer System',
            endpoint: 'receive_pa_status_updates',
            type: 'External',
            apiType: 'Webhook',
            authentication: 'JWT Signature Verification',
            purpose: 'Receive real-time updates on prior authorization status',
          },
        ],
      },
      graphqlRequirements: {
        requiredQueries: [
          {
            queryName: 'getPatientMedications',
            purpose: 'Fetch patient medication history for prior auth context',
            dataResources: 'Patient, MedicationRequest',
            operationType: 'FHIR Search',
          },
        ],
        requiredMutations: [
          {
            mutationName: 'createPriorAuthRequest',
            purpose: 'Submit new prior authorization request',
            operation: 'Create prior authorization task',
            operationType: 'FHIR Create',
          },
        ],
      },
    },
    healthcareStandards: {
      fhirResourceMapping: [
        {
          useCase: 'Prior authorization request submission',
          fhirResource: 'Task',
          profile: 'Da Vinci ePA Task Profile',
        },
        {
          useCase: 'Patient medication history retrieval',
          fhirResource: 'MedicationRequest',
          profile: 'US Core MedicationRequest',
        },
      ],
    },
    performanceScale: {
      performanceTargets: [
        {
          userAction: 'Load patient medication list',
          p50Target: '< 500 ms',
          p99Target: '< 2 seconds',
        },
      ],
      loadProjections: [
        {
          metric: 'API requests per minute',
          projectedVolume: '1000 requests/minute',
          peak: '5000 requests/minute',
        },
      ],
      dataRetention: [
        {
          dataType: 'Prior authorization requests',
          retentionPeriod: '7 years',
          archivalStrategy: 'Cold storage after 2 years',
        },
      ],
      growthProjections: [
        {
          data: 'Prior authorization records',
          storageGrowthRate: '100 MB per month',
          hotStorageRequirement: '5 GB',
          annualColdStorageRequirement: '50 GB',
        },
      ],
    },
  };
};
