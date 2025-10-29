import axios, { type AxiosInstance } from 'axios';

export interface TestContext {
  httpClient: AxiosInstance;
  baseURL: string;
  createdRequirementIds: string[];
  createdBusinessRuleDocumentIds: string[];
  createdInitiativeResourceIds?: string[];
}

/**
 * Clear all ADRs from the database for clean E2E test runs
 */
export async function clearADRs(context: TestContext): Promise<void> {
  try {
    // Get all ADRs
    const response = await context.httpClient.get(
      '/architecture-decision-records'
    );
    if (response.status === 200 && Array.isArray(response.data)) {
      // Delete each ADR
      for (const adr of response.data) {
        await context.httpClient.delete(
          `/architecture-decision-records/${adr.id}`
        );
      }
      console.log(`Cleared ${response.data.length} ADRs from E2E database`);
    }
  } catch (error) {
    console.warn('Failed to clear ADRs:', (error as Error).message);
  }
}

export async function createTestClient(): Promise<TestContext> {
  // Connect to already running service
  // E2E tests use port 3002 (dev uses 3001)
  const port = process.env.PORT || 3002;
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
      `Cannot connect to product-initiatives-api at ${baseURL}. ` +
        `Please ensure the service is running with: npx nx serve product-initiatives-api\n` +
        `Original error: ${(error as Error).message}`
    );
  }

  return {
    httpClient,
    baseURL,
    createdRequirementIds: [],
    createdBusinessRuleDocumentIds: [],
  };
}

export async function cleanupTestClient(context: TestContext): Promise<void> {
  // Note: Service doesn't have DELETE endpoint, but test data is stored in files
  // This is acceptable for e2e testing as test files can be cleaned up between test runs
  const totalCreated =
    context.createdRequirementIds.length +
    context.createdBusinessRuleDocumentIds.length;

  if (totalCreated > 0) {
    console.log(
      `Note: Created ${context.createdRequirementIds.length} test requirements and ${context.createdBusinessRuleDocumentIds.length} test business rule documents in file storage`
    );
    console.log(
      'Test data will remain in files for manual inspection if needed'
    );
    console.log('Test files can be cleaned up by removing the data directory');
  }
}

export function trackCreatedRequirement(
  context: TestContext,
  id: string
): void {
  context.createdRequirementIds.push(id);
}

export function trackCreatedBusinessRuleDocument(
  context: TestContext,
  id: string
): void {
  context.createdBusinessRuleDocumentIds.push(id);
}

export const createValidTechnicalRequirement = (initiativeId?: string) => {
  const timestamp = Date.now();
  const randomNum = Math.floor(Math.random() * 1000);

  const req = {
    metadata: {
      feature: `e2e-testing-${timestamp}-${randomNum}`,
      purpose:
        'End-to-end testing for API validation and functionality verification',
      status: 'Draft' as const, // Valid enum: Draft, Review, Approved, Final
      created: new Date().toISOString().split('T')[0], // YYYY-MM-DD format
    },
    basicInfo: {
      description: `A comprehensive test requirement for end-to-end testing validation of the technical requirements API - ${timestamp}-${randomNum}`,
      priority: 'High' as const, // Valid enum: Low, Medium, High, Critical
      tags: ['test', 'e2e', 'api'],
    },
    assumptions: [
      'Test data is properly formatted',
      'API endpoint is responding',
      'Database is available',
    ],
    problemSolutionContext: {
      businessProblem: 'E2E testing requires valid technical requirements data',
      highLevelTechnicalApproach: 'REST API with JSON schema validation',
      keyTechnicalChallenges: 'Maintaining test data integrity',
      solutionArchitecture: 'Microservices with validation layer',
    },
    securityAuthentication: {
      oauth2Scopes: [
        {
          scope: 'patient/Patient.read',
          purpose: 'Read patient data for testing',
          userRoles: ['Tester'],
        },
      ],
      roleBasedAccessControls: [
        {
          userRole: 'Tester',
          controlName: 'Test Data Access',
          dataResource: 'Test',
          accessLevel: 'Read' as const,
          contextRestrictions: 'Testing only',
          requiredScope: 'patient/Patient.read',
        },
      ],
    },
    serviceDependencies: {
      internalServices: [
        {
          service: 'Test Service',
          fhirEndpoint: 'GET /fhir/Patient',
          purpose: 'Test FHIR endpoint',
        },
      ],
      externalIntegrations: {
        outgoingEndpoints: [],
        incomingEndpoints: [],
      },
      graphqlRequirements: {
        requiredQueries: [],
        requiredMutations: [],
      },
    },
    healthcareStandards: {
      fhirResourceMapping: [
        {
          useCase: 'Test use case',
          fhirResource: 'Patient',
          profile: 'US Core Patient',
        },
      ],
    },
    workflowOrchestration: {
      workflowDefinitions: [],
      workflowDetails: [],
      decisionTables: [],
    },
    eventsNotifications: {
      entityLifecycleEvents: [],
    },
    uiTechnicalRequirements: {
      screenSpecs: [],
      componentSpecs: [],
      notificationSpecs: [],
    },
    performanceScale: {
      performanceTargets: [],
      loadProjections: [],
      dataRetention: [],
      growthProjections: [],
    },
    testingQuality: {
      testScenarios: [],
      productionSmokeTests: [],
      monitoringAlerting: [],
    },
    risksMitigations: {
      technicalRisks: [],
    },
    openQuestions: {
      architectureQuestions: [],
    },
  };

  if (initiativeId) {
    (req as any).initiativeId = initiativeId;
  }

  return req;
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
      description: `A comprehensive test requirement with complex schema validation including all enterprise features - ${timestamp}-${randomNum}`,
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

export const createValidBusinessRuleDocument = () => {
  const timestamp = Date.now();
  const randomNum = Math.floor(Math.random() * 1000);

  return {
    metadata: {
      documentName: `E2E Test Business Rule Document ${timestamp}`,
      productInitiative: `Product Initiative ${randomNum}`,
      status: 'Draft', // Valid enum: Draft, Review, Approved, Final
      owner: 'E2E Test Owner',
    },
    scopeDefinition: {
      problemStatement:
        'End-to-end testing requires comprehensive validation of business rule document creation and management functionality',
      scopeDescription:
        'This document defines the scope for testing business rule document CRUD operations through automated e2e testing',
      targetUsers: ['Developers', 'QA Engineers', 'Product Managers'],
    },
    businessRequirements: {
      functionalRequirements: [
        'System must support creating business rule documents via REST API',
        'System must validate all required fields during document creation',
      ],
      acceptanceCriteria: [
        'Document creation returns 201 status with generated ID',
        'Document retrieval returns complete document data',
      ],
    },
  };
};

export const createComplexBusinessRuleDocument = () => {
  const timestamp = Date.now();
  const randomNum = Math.floor(Math.random() * 1000);

  return {
    metadata: {
      documentName: `Complex E2E Test Business Rule Document ${timestamp}`,
      productInitiative: `Advanced Product Initiative ${randomNum}`,
      status: 'Draft',
      owner: 'E2E Test Lead',
      createdDate: new Date().toISOString().split('T')[0],
      lastModified: new Date().toISOString().split('T')[0],
    },
    scopeDefinition: {
      problemStatement:
        'Complex business rules require comprehensive documentation and validation processes to ensure proper implementation across distributed systems',
      scopeDescription:
        'This document establishes the framework for managing complex business logic validation, approval workflows, and cross-system integration requirements',
      outOfScope: [
        'Legacy system migration requirements',
        'Third-party vendor compliance validation',
      ],
      targetUsers: [
        'Technical Architects',
        'Business Analysts',
        'Compliance Officers',
        'Development Teams',
      ],
    },
    businessRequirements: {
      functionalRequirements: [
        'System must support multi-level approval workflows for business rule changes',
        'System must provide audit trail for all business rule modifications',
        'System must validate business rule consistency across all integration points',
      ],
      nonFunctionalRequirements: [
        'Business rule evaluation must complete within 100ms for real-time decisions',
        'System must support 10,000 concurrent business rule evaluations',
      ],
      acceptanceCriteria: [
        'All business rule changes require documented approval before implementation',
        'System provides real-time validation feedback during rule configuration',
        'Audit logs capture all rule changes with user attribution and timestamps',
      ],
      constraints: [
        'Must comply with SOX requirements for financial business rules',
        'Cannot modify rules during peak business hours without emergency approval',
      ],
    },
    additionalContext: {
      dependencies: [
        'Identity Management Service for user authentication',
        'Audit Service for compliance logging',
        'Notification Service for approval workflows',
      ],
      assumptions: [
        'Users have appropriate permissions for their assigned business domains',
        'Network connectivity is available for real-time rule validation',
        'Database performance meets SLA requirements for rule evaluation',
      ],
      risks: [
        'Complex rule interdependencies may create validation bottlenecks',
        'High-frequency rule changes could impact system performance',
        'Regulatory changes may require rapid rule modification capabilities',
      ],
    },
  };
};
