import type { TechnicalRequirementsDocument } from '@product-initiatives-api/technical-requirements-models';

// Simple DTO that matches the interface structure from the models library
// TypeScript types provide compile-time validation
export class CreateTechnicalRequirementDto
  implements TechnicalRequirementsDocument
{
  initiativeId?: string;

  confluencePageUrl?: string | null;

  metadata!: {
    feature: string;
    purpose: string;
    targetRelease: string;
    businessRulesDocument?: string | null;
    productRequirements?: string | null;
    status: 'Draft' | 'Review' | 'Approved' | 'Final';
    created: string | null;
    approved?: string | null;
    technicalLead: string;
    productManager: string;
  };

  assumptions!: string[];

  problemSolutionContext!: {
    businessProblem: string;
    highLevelTechnicalApproach: string;
    keyTechnicalChallenges: string;
    solutionArchitecture: string;
  };

  securityAuthentication!: {
    oauth2Scopes: Array<{
      scope: string; // Pattern: ^(patient|user|system)/[A-Za-z]+\.(read|write|rs|cruds|\*)$
      purpose: string;
      userRoles: string[];
    }>;
    roleBasedAccessControls: Array<{
      userRole: string;
      controlName: string;
      dataResource: string;
      accessLevel: 'Read' | 'Write' | 'Full';
      contextRestrictions: string;
      requiredScope: string;
    }>;
  };

  serviceDependencies!: {
    internalServices: Array<{
      service: string;
      fhirEndpoint: string; // Pattern: ^(GET|POST|PUT|DELETE) /fhir/
      purpose: string;
    }>;
    externalIntegrations: {
      outgoingEndpoints: Array<{
        system: string;
        endpoint: string;
        type: 'External' | 'Acquisition' | 'Legacy';
        apiType: 'REST' | 'Kafka' | 'GraphQL' | 'SOAP';
        authentication: string;
        purpose: string;
      }>;
      incomingEndpoints: Array<{
        system: string;
        endpoint: string;
        type: 'External' | 'Acquisition' | 'Legacy';
        apiType: 'Webhook' | 'Kafka' | 'WebSocket';
        authentication: string;
        purpose: string;
      }>;
    };
    graphqlRequirements: {
      requiredQueries: Array<{
        queryName: string;
        purpose: string;
        dataResources: string;
        operationType: 'FHIR Read' | 'FHIR Search' | 'Non-FHIR';
      }>;
      requiredMutations: Array<{
        mutationName: string;
        purpose: string;
        operation: string;
        operationType:
          | 'FHIR Create'
          | 'FHIR Update'
          | 'FHIR Delete'
          | 'Non-FHIR';
      }>;
    };
  };

  healthcareStandards!: {
    fhirResourceMapping: Array<{
      useCase: string;
      fhirResource: string;
      profile: string;
    }>;
  };

  workflowOrchestration!: {
    workflowDefinitions: Array<{
      workflowName: string;
      workflowType:
        | 'Saga/Compensation'
        | 'State Machine'
        | 'Sequential'
        | 'Service Task'
        | 'Event-Driven'
        | 'Human-Centric';
      bpmElements: string;
      dmnTables: string;
      externalCalls: string;
      humanTasks: string;
      errorPaths: string;
    }>;
    workflowDetails: Array<{
      workflowName: string;
      steps: Array<{
        action: string;
        actor: string;
        errorHandling?: string | null;
      }>;
    }>;
    decisionTables: Array<{
      tableName: string;
      inputs: string[];
      outputs: string[];
      rules: Array<{
        inputs: (string | number | boolean)[];
        outputs: (string | number | boolean | null)[];
        action: string;
      }>;
    }>;
  };

  eventsNotifications!: {
    entityLifecycleEvents: Array<{
      eventName: string; // Pattern: ^[a-z]+\.[a-z]+(\.[a-z]+)?$
      primaryResource: string;
      triggerCondition: string;
      eventPayload: string;
      interaction: 'Create' | 'Update' | 'Delete' | 'N/A';
      fhirPathExpression?: string | null;
    }>;
  };

  uiTechnicalRequirements!: {
    screenSpecs: Array<{
      name: string;
      purpose: string;
      screenComponents: string;
      performanceTarget: string;
    }>;
    componentSpecs: Array<{
      name: string;
      purpose: string;
      screen: string;
      dataElements: string;
      userActions: string;
      note?: string | null;
    }>;
    notificationSpecs: Array<{
      name: string;
      purpose: string;
      channel: 'SMS' | 'Email' | 'Fax' | 'In-App' | 'External Vendor';
      dataElements: string;
    }>;
    generatedDocumentSpecs?:
      | Array<{
          name: string;
          purpose: string;
          type: 'CSV' | 'Word' | 'PDF' | 'Image' | 'Other';
          dataElements: string;
        }>
      | string;
  };

  performanceScale!: {
    performanceTargets: Array<{
      userAction: string;
      p50Target: string;
      p99Target: string;
      notes?: string | null;
    }>;
    loadProjections: Array<{
      metric: string;
      projectedVolume: string;
      peak?: string | null;
      notes?: string | null;
    }>;
    dataRetention: Array<{
      dataType: string;
      retentionPeriod: string;
      archivalStrategy: string;
      notes?: string | null;
    }>;
    growthProjections: Array<{
      data: string;
      storageGrowthRate: string;
      hotStorageRequirement: string;
      annualColdStorageRequirement: string;
      notes?: string | null;
    }>;
  };

  testingQuality!: {
    testScenarios: Array<{
      feature: string;
      scenarios: Array<{
        name: string;
        type: 'Happy Path' | 'Failure';
        given: string[];
        when: string[];
        then: string[];
      }>;
    }>;
    productionSmokeTests: Array<{
      workflow: string;
      reason: string;
      keyChecks: string;
    }>;
    monitoringAlerting: Array<{
      metric: string;
      alertThreshold: string;
      action: string;
    }>;
  };

  risksMitigations!: {
    technicalRisks: Array<{
      risk: string;
      identifiedBy: 'Product' | 'Technology' | 'Other';
      impact: 'Low' | 'Medium' | 'High' | 'Critical';
      probability: 'Low' | 'Medium' | 'High';
      mitigationStrategy: string;
    }>;
  };

  openQuestions!: {
    architectureQuestions: Array<{
      question: string;
      impactOnArchitecture: string;
      sizingImpact: 'Small' | 'Medium' | 'Large';
      needByWhen: string;
      answer?: string | null;
      answeredBy?: string | null;
      answeredOn?: string | null;
    }>;
  };
}
