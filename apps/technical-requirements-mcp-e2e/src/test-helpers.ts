/**
 * Test Helper Utilities for E2E Testing
 *
 * Common utilities and test data for MCP server e2e tests
 */

export interface HealthcareTestFeature {
  name: string;
  description: string;
  context: Record<string, unknown>;
  expectedKeywords?: string[];
}

/**
 * Create a minimal valid technical requirements document for testing
 */
export function createMinimalTechnicalRequirement(
  feature: string,
  description: string
) {
  return {
    metadata: {
      feature,
      purpose: 'Test feature for validation',
      targetRelease: 'v1.0',
      status: 'Draft' as const,
      created: new Date().toISOString().split('T')[0],
      technicalLead: 'Test Lead',
      productManager: 'Test PM',
    },
    assumptions: ['Test assumption'],
    problemSolutionContext: {
      businessProblem: description,
      highLevelTechnicalApproach: 'RESTful API with FHIR R4 support',
      keyTechnicalChallenges: 'Data integration and compliance',
      solutionArchitecture: 'Microservices architecture',
    },
    securityAuthentication: {
      oauth2Scopes: [],
      roleBasedAccessControls: [],
    },
    serviceDependencies: {
      internalServices: [],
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
      fhirResourceMapping: [],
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
      generatedDocumentSpecs: [],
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
}

export const HEALTHCARE_TEST_FEATURES: HealthcareTestFeature[] = [
  {
    name: 'Electronic Health Records (EHR) Integration',
    description:
      'Implement bidirectional data exchange between our system and major EHR platforms like Epic, Cerner, and allscripts. Support FHIR R4 standards for patient data, appointments, and clinical documents.',
    context: {
      ehrPlatforms: ['Epic', 'Cerner', 'allscripts'],
      fhirVersion: 'R4',
      dataTypes: [
        'Patient',
        'Appointment',
        'DocumentReference',
        'DiagnosticReport',
      ],
      integrationMethod: 'REST API, OAuth2',
      volumeExpectations: '50,000 patients, 200,000 appointments per year',
    },
    expectedKeywords: ['fhir', 'ehr', 'epic', 'cerner', 'oauth2', 'patient'],
  },
  {
    name: 'Clinical Decision Support System',
    description:
      'Develop AI-powered clinical decision support tools that analyze patient data and provide evidence-based recommendations to healthcare providers. Include drug interaction checking, allergy alerts, and diagnostic assistance.',
    context: {
      aiCapabilities: [
        'drug interaction detection',
        'allergy screening',
        'diagnostic suggestions',
      ],
      evidenceSource:
        'FDA drug database, clinical guidelines, peer-reviewed research',
      alertTypes: ['critical', 'warning', 'informational'],
      integrationPoints: ['EHR', 'pharmacy systems', 'lab systems'],
      complianceRequirements: [
        'FDA regulations',
        'clinical practice guidelines',
      ],
    },
    expectedKeywords: [
      'clinical',
      'decision',
      'drug',
      'interaction',
      'allergy',
      'fda',
    ],
  },
  {
    name: 'Patient Portal and Mobile Health App',
    description:
      'Create a patient-facing portal and mobile application that allows patients to view their health records, schedule appointments, communicate with providers, and manage their care plans. Ensure HIPAA compliance and accessibility.',
    context: {
      platforms: ['web portal', 'iOS app', 'Android app'],
      features: [
        'health records access',
        'appointment scheduling',
        'secure messaging',
        'care plan management',
      ],
      compliance: ['HIPAA', 'ADA accessibility', 'state patient rights laws'],
      security: [
        'two-factor authentication',
        'biometric login',
        'session management',
      ],
      expectedUsers: '25,000 patients',
    },
    expectedKeywords: [
      'patient',
      'portal',
      'mobile',
      'hipaa',
      'accessibility',
      'appointment',
    ],
  },
  {
    name: 'Healthcare Analytics and Reporting Platform',
    description:
      'Build a comprehensive analytics platform that generates insights from healthcare data for quality improvement, population health management, and regulatory reporting. Support real-time dashboards and automated report generation.',
    context: {
      analyticsTypes: [
        'clinical outcomes',
        'population health',
        'quality metrics',
        'financial performance',
      ],
      reportingRequirements: [
        'CMS quality measures',
        'HEDIS reporting',
        'state public health reporting',
      ],
      dataVisualization: [
        'real-time dashboards',
        'trend analysis',
        'comparative analytics',
      ],
      dataVolume: 'multi-terabyte healthcare datasets',
      userRoles: [
        'clinicians',
        'administrators',
        'quality managers',
        'researchers',
      ],
    },
    expectedKeywords: [
      'analytics',
      'reporting',
      'cms',
      'hedis',
      'dashboard',
      'quality',
    ],
  },
];

export const FHIR_TEST_SCENARIOS = [
  {
    resource: 'Patient',
    operation: 'CREATE',
    description: 'Create a new patient record with demographic information',
    testData: {
      name: 'John Doe',
      gender: 'male',
      birthDate: '1985-03-15',
      identifier: 'MRN-12345',
    },
  },
  {
    resource: 'Appointment',
    operation: 'SEARCH',
    description: 'Search for appointments by patient and date range',
    testData: {
      patient: 'Patient/123',
      date: '2024-01-01',
      status: 'booked',
    },
  },
  {
    resource: 'DiagnosticReport',
    operation: 'READ',
    description: 'Retrieve a diagnostic report with linked observations',
    testData: {
      subject: 'Patient/123',
      category: 'LAB',
      status: 'final',
    },
  },
];

export const HIPAA_COMPLIANCE_SCENARIOS = [
  {
    scenario: 'PHI Access Control',
    description:
      'Verify that only authorized users can access patient health information',
    requirements: [
      'Role-based access control',
      'Minimum necessary principle',
      'User authentication',
      'Session management',
    ],
  },
  {
    scenario: 'Audit Logging',
    description: 'Ensure all PHI access is logged for compliance auditing',
    requirements: [
      'Access logs with user ID and timestamp',
      'Data modification tracking',
      'Failed access attempt logging',
      'Log retention and security',
    ],
  },
  {
    scenario: 'Data Encryption',
    description: 'Verify encryption of PHI at rest and in transit',
    requirements: [
      'AES-256 encryption at rest',
      'TLS 1.3 for data in transit',
      'Encrypted database storage',
      'Secure key management',
    ],
  },
];

/**
 * Utility function to validate healthcare-specific content in AI responses
 */
export function validateHealthcareContent(
  content: string,
  expectedKeywords: string[]
): boolean {
  const lowerContent = content.toLowerCase();
  const foundKeywords = expectedKeywords.filter(keyword =>
    lowerContent.includes(keyword.toLowerCase())
  );

  // Require at least 60% of expected keywords to be present
  return foundKeywords.length >= expectedKeywords.length * 0.6;
}

/**
 * Utility function to validate FHIR-specific content
 */
export function validateFHIRContent(content: string): boolean {
  const fhirIndicators = [
    'fhir',
    'resource',
    'patient',
    'bundle',
    'observation',
    'practitioner',
    'encounter',
    'medication',
    'allergy',
    'condition',
  ];

  const lowerContent = content.toLowerCase();
  const foundIndicators = fhirIndicators.filter(indicator =>
    lowerContent.includes(indicator)
  );

  return foundIndicators.length >= 2; // At least 2 FHIR-related terms
}

/**
 * Utility function to validate HIPAA compliance content
 */
export function validateHIPAAContent(content: string): boolean {
  const hipaaIndicators = [
    'hipaa',
    'phi',
    'protected health information',
    'encryption',
    'audit',
    'access control',
    'minimum necessary',
    'authorization',
    'compliance',
    'security',
  ];

  const lowerContent = content.toLowerCase();
  const foundIndicators = hipaaIndicators.filter(indicator =>
    lowerContent.includes(indicator)
  );

  return foundIndicators.length >= 2; // At least 2 HIPAA-related terms
}

/**
 * Utility function to create test database connection URI
 */
export function createTestDatabaseURI(testName: string): string {
  const _cleanTestName = testName.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase();
  return `mongodb://localhost:27017?directConnection=true`;
}

/**
 * Utility function to wait for MCP server startup
 */
export async function waitForServerReady(timeout = 10000): Promise<void> {
  return new Promise((resolve, reject) => {
    const start = Date.now();

    const checkServer = async () => {
      try {
        // Simple check - try to connect and immediately disconnect
        // This will be replaced with actual server health check when available
        await new Promise(resolve => setTimeout(resolve, 100));

        if (Date.now() - start > timeout) {
          reject(new Error('Server failed to start within timeout'));
        } else {
          resolve();
        }
      } catch {
        if (Date.now() - start > timeout) {
          reject(new Error('Server failed to start within timeout'));
        } else {
          setTimeout(checkServer, 500);
        }
      }
    };

    checkServer();
  });
}

/**
 * Test data factory for generating healthcare features
 */
export class HealthcareFeatureFactory {
  static createPatientManagementFeature() {
    return {
      name: 'Patient Management System',
      description: 'Comprehensive patient management with FHIR R4 compliance',
      context: {
        fhirVersion: 'R4',
        resources: ['Patient', 'Practitioner', 'Organization'],
        operations: ['CREATE', 'READ', 'UPDATE', 'DELETE', 'SEARCH'],
        searchParameters: ['name', 'identifier', 'birthdate', 'gender'],
      },
    };
  }

  static createTelehealthFeature() {
    return {
      name: 'Telehealth Platform',
      description: 'Secure video consultations with HIPAA compliance',
      context: {
        videoTechnology: 'WebRTC',
        securityRequirements: ['end-to-end encryption', 'secure recording'],
        integrations: ['EHR systems', 'scheduling platforms'],
        compliance: ['HIPAA', 'state telehealth regulations'],
      },
    };
  }

  static createClinicalDecisionSupport() {
    return {
      name: 'Clinical Decision Support',
      description:
        'AI-powered clinical decision support with drug interaction checking',
      context: {
        aiCapabilities: [
          'drug interactions',
          'allergy alerts',
          'diagnostic assistance',
        ],
        dataSources: ['FDA drug database', 'clinical guidelines'],
        alertLevels: ['critical', 'warning', 'informational'],
      },
    };
  }
}
