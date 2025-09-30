import type { TechnicalEstimatesDocument } from '@principal-architect-service/technical-estimates-models';

// Simple DTO that matches the interface structure from the models library
// TypeScript types provide compile-time validation
export class CreateTechnicalEstimateDto implements TechnicalEstimatesDocument {
  metadata!: {
    feature: string;
    purpose: string;
    targetRelease: string;
    status: 'Draft' | 'Review' | 'Approved' | 'Final';
    created: string;
    technicalLead: string;
    productManager: string;
    estimator: string;
  };

  securityAuthentication!: {
    oauth2Scopes: Array<{
      name: string;
      type: 'New' | 'Enhancement' | 'Existing';
      complexity: 'Low' | 'Medium' | 'High' | 'Critical';
      devWeeks: number;
      qaWeeks: number;
      deployWeeks: number;
      multiplier: number;
      totalWeeks: number;
      batchingApplied?: boolean;
      notes?: string;
    }>;
    roleBasedAccessControls: Array<{
      name: string;
      type: 'New' | 'Enhancement' | 'Existing';
      complexity: 'Low' | 'Medium' | 'High' | 'Critical';
      devWeeks: number;
      qaWeeks: number;
      deployWeeks: number;
      multiplier: number;
      totalWeeks: number;
      batchingApplied?: boolean;
      notes?: string;
    }>;
    subtotalWeeks: number;
  };

  serviceDependencies!: {
    internalServicesFHIR?: Array<{
      name: string;
      type: 'New' | 'Enhancement' | 'Existing';
      complexity: 'Low' | 'Medium' | 'High' | 'Critical';
      devWeeks: number;
      qaWeeks: number;
      deployWeeks: number;
      multiplier: number;
      totalWeeks: number;
      batchingApplied?: boolean;
      notes?: string;
    }>;
    internalServicesNonFHIR?: Array<{
      name: string;
      type: 'New' | 'Enhancement' | 'Existing';
      complexity: 'Low' | 'Medium' | 'High' | 'Critical';
      devWeeks: number;
      qaWeeks: number;
      deployWeeks: number;
      multiplier: number;
      totalWeeks: number;
      batchingApplied?: boolean;
      notes?: string;
    }>;
    externalIntegrationsOutgoing?: Array<{
      name: string;
      type: 'New' | 'Enhancement' | 'Existing';
      complexity: 'Low' | 'Medium' | 'High' | 'Critical';
      devWeeks: number;
      qaWeeks: number;
      deployWeeks: number;
      multiplier: number;
      totalWeeks: number;
      batchingApplied?: boolean;
      notes?: string;
      endpointAdapter?: string;
      system?: string;
    }>;
    externalIntegrationsIncoming?: Array<{
      name: string;
      type: 'New' | 'Enhancement' | 'Existing';
      complexity: 'Low' | 'Medium' | 'High' | 'Critical';
      devWeeks: number;
      qaWeeks: number;
      deployWeeks: number;
      multiplier: number;
      totalWeeks: number;
      batchingApplied?: boolean;
      notes?: string;
      endpointAdapter?: string;
      system?: string;
    }>;
    subgraphQueries?: Array<{
      name: string;
      dataSource: 'FHIR' | 'Non-FHIR';
      type: 'New' | 'Enhancement' | 'Existing';
      complexity: 'Low' | 'Medium' | 'High' | 'Critical';
      devWeeks: number;
      qaWeeks: number;
      deployWeeks: number;
      totalWeeks: number;
    }>;
    subgraphMutations?: Array<{
      name: string;
      dataSource: 'FHIR' | 'Non-FHIR';
      type: 'New' | 'Enhancement' | 'Existing';
      complexity: 'Low' | 'Medium' | 'High' | 'Critical';
      devWeeks: number;
      qaWeeks: number;
      deployWeeks: number;
      totalWeeks: number;
    }>;
    subtotalWeeks: number;
  };

  healthcareStandards!: {
    fhirResourceProfiles: Array<{
      name: string;
      type: 'New' | 'Enhancement' | 'Existing';
      complexity: 'Low' | 'Medium' | 'High' | 'Critical';
      devWeeks: number;
      qaWeeks: number;
      deployWeeks: number;
      multiplier: number;
      totalWeeks: number;
      batchingApplied?: boolean;
      notes?: string;
      profileName?: string;
      fhirResource?: string;
      profileType?: 'US Core' | 'Custom' | 'IG' | 'Standard';
    }>;
    subtotalWeeks: number;
  };

  workflowOrchestration!: {
    bpmWorkflows: Array<{
      workflowName: string;
      workflowType:
        | 'Saga/Compensation'
        | 'State Machine'
        | 'Sequential'
        | 'Service Task';
      complexity: 'Low' | 'Medium' | 'High' | 'Critical';
      devWeeks: number;
      qaWeeks: number;
      deployWeeks: number;
      totalWeeks: number;
      complexityFactors?: {
        bpmElements?: number;
        externalCalls?: number;
        humanTasks?: number;
        compensationLogic?: boolean;
      };
    }>;
    subtotalWeeks: number;
  };

  eventsNotifications!: {
    eventPublishersFHIR?: Array<{
      name: string;
      type: 'New' | 'Enhancement' | 'Existing';
      complexity: 'Low' | 'Medium' | 'High' | 'Critical';
      devWeeks: number;
      qaWeeks: number;
      deployWeeks: number;
      multiplier: number;
      totalWeeks: number;
      batchingApplied?: boolean;
      notes?: string;
      eventTopicName?: string;
      eventEntity?: string;
    }>;
    eventPublishersNonFHIR?: Array<{
      name: string;
      type: 'New' | 'Enhancement' | 'Existing';
      complexity: 'Low' | 'Medium' | 'High' | 'Critical';
      devWeeks: number;
      qaWeeks: number;
      deployWeeks: number;
      multiplier: number;
      totalWeeks: number;
      batchingApplied?: boolean;
      notes?: string;
      eventTopicName?: string;
      eventEntity?: string;
    }>;
    eventConsumers?: Array<{
      name: string;
      type: 'New' | 'Enhancement' | 'Existing';
      complexity: 'Low' | 'Medium' | 'High' | 'Critical';
      devWeeks: number;
      qaWeeks: number;
      deployWeeks: number;
      multiplier: number;
      totalWeeks: number;
      batchingApplied?: boolean;
      notes?: string;
      eventTopicName?: string;
      eventEntity?: string;
    }>;
    notificationDelivery?: Array<{
      name: string;
      type: 'New' | 'Enhancement' | 'Existing';
      complexity: 'Low' | 'Medium' | 'High' | 'Critical';
      devWeeks: number;
      qaWeeks: number;
      deployWeeks: number;
      multiplier: number;
      totalWeeks: number;
      batchingApplied?: boolean;
      notes?: string;
      templateName?: string;
      channel?: 'SMS' | 'Email' | 'Fax' | 'In-App' | 'External';
    }>;
    subtotalWeeks: number;
  };

  uiTechnicalRequirements!: {
    screens: Array<{
      screenName: string;
      screenPurpose: string;
      type: 'New' | 'Enhancement' | 'Existing';
      complexity: 'Low' | 'Medium' | 'High' | 'Critical';
      devWeeks: number;
      qaWeeks: number;
      deployWeeks?: number;
      totalWeeks: number;
    }>;
    components: Array<{
      name: string;
      type: 'New' | 'Enhancement' | 'Existing';
      complexity: 'Low' | 'Medium' | 'High' | 'Critical';
      devWeeks: number;
      qaWeeks: number;
      deployWeeks: number;
      multiplier: number;
      totalWeeks: number;
      batchingApplied?: boolean;
      notes?: string;
      componentName?: string;
      componentPurpose?: string;
    }>;
    documentGeneration?: Array<{
      name: string;
      type: 'New' | 'Enhancement' | 'Existing';
      complexity: 'Low' | 'Medium' | 'High' | 'Critical';
      devWeeks: number;
      qaWeeks: number;
      deployWeeks: number;
      multiplier: number;
      totalWeeks: number;
      batchingApplied?: boolean;
      notes?: string;
      documentName?: string;
      documentType?: 'CSV' | 'Word' | 'PDF' | 'Image' | 'Other';
    }>;
    subtotalWeeks: number;
  };

  performanceScale!: {
    performanceOptimizations: Array<{
      name: string;
      type: 'New' | 'Enhancement' | 'Existing';
      complexity: 'Low' | 'Medium' | 'High' | 'Critical';
      devWeeks: number;
      qaWeeks: number;
      deployWeeks: number;
      multiplier: number;
      totalWeeks: number;
      batchingApplied?: boolean;
      notes?: string;
      componentName?: string;
      optimizationType?:
        | 'Caching'
        | 'Indexing'
        | 'Query Optimization'
        | 'Other';
    }>;
    dataMigrationArchival: Array<{
      name: string;
      type: 'New' | 'Enhancement' | 'Existing';
      complexity: 'Low' | 'Medium' | 'High' | 'Critical';
      devWeeks: number;
      qaWeeks: number;
      deployWeeks: number;
      multiplier: number;
      totalWeeks: number;
      batchingApplied?: boolean;
      notes?: string;
      migrationName?: string;
      migrationType?: 'Data Migration' | 'Archival Setup' | 'Other';
    }>;
    subtotalWeeks: number;
  };

  testingQuality!: {
    featureE2ETests: Array<{
      name: string;
      testScope: string;
      type: 'New' | 'Enhancement' | 'Existing';
      complexity: 'Low' | 'Medium' | 'High' | 'Critical';
      devWeeks: number;
      deployWeeks?: number;
      multiplier?: number;
      totalWeeks: number;
    }>;
    smokeTests: Array<{
      name: string;
      testScope: string;
      type: 'New' | 'Enhancement' | 'Existing';
      complexity: 'Low' | 'Medium' | 'High' | 'Critical';
      devWeeks: number;
      deployWeeks?: number;
      multiplier?: number;
      totalWeeks: number;
    }>;
    monitoringAlerting: Array<{
      monitorName: string;
      monitoringType: 'APM' | 'External Integration' | 'Custom';
      type: 'New' | 'Enhancement' | 'Existing';
      complexity: 'Low' | 'Medium' | 'High' | 'Critical';
      devWeeks: number;
      deployWeeks: number;
      multiplier: number;
      totalWeeks: number;
    }>;
    subtotalWeeks: number;
  };

  platformCapabilities!: {
    platformServicesSetup: Array<{
      platformService: string;
      setupType: 'Configuration' | 'Full Setup';
      type: 'New' | 'Enhancement' | 'Existing';
      complexity: 'Low' | 'Medium' | 'High' | 'Critical';
      setupWeeks: number;
      qaWeeks: number;
      deployWeeks: number;
      multiplier: number;
      totalWeeks: number;
      notes?: string;
    }>;
    subtotalWeeks: number;
  };

  summary!: {
    totalsByCategory: Array<{
      category: string;
      weeks: number;
    }>;
    grandTotalWeeks: number;
  };

  assumptions!: {
    keyAssumptions: Array<{
      assumption: string;
      validated: boolean;
    }>;
    externalDependencies: Array<{
      dependency: string;
      impact: string;
      resolved: boolean;
    }>;
    openQuestions: Array<{
      question: string;
      potentialImpact: string;
      estimatedAdditionalWeeks?: string;
    }>;
  };

  criticalPath!: Array<{
    item: string;
    weeks: number;
    blocker: string;
    priority?: number;
  }>;

  notes?: string[];
}
