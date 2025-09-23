// TypeScript types for MCP client operations

export interface TechnicalRequirement {
  _id?: string;
  metadata: {
    feature: string;
    purpose: string;
    targetRelease: string;
    status: 'Draft' | 'Review' | 'Approved' | 'Final';
    created: string;
    technicalLead: string;
    productManager: string;
  };
  assumptions: string[];
  problemSolutionContext: {
    businessProblem: string;
    proposedSolution: string;
    highLevelTechnicalApproach: string;
    keyTechnicalChallenges: string;
    solutionArchitecture: string;
    successCriteria: string[];
    businessRules: string[];
  };
  securityAuthentication: {
    authenticationMethods: string[];
    tokenManagement: string;
    oauthScopes: Array<{
      scopeName: string;
      purposeDescription: string;
      associatedUserRoles: string[];
      dataAccessRestrictions: string;
    }>;
  };
  serviceDependencies: {
    internalServices: string[];
    externalIntegrations: {
      outgoingEndpoints: Array<{
        endpoint: string;
        dataProvided: string;
      }>;
      incomingEndpoints: Array<{
        endpoint: string;
        dataReceived: string;
      }>;
    };
    graphqlOperations: {
      queries: Array<{
        queryName: string;
        dataReturned: string;
      }>;
      mutations: Array<{
        mutationName: string;
        dataModified: string;
      }>;
    };
  };
  healthcareStandards: {
    fhirCompliance: string;
    dataPrivacyRequirements: string;
    auditLoggingRequirements: string;
  };
  workflowOrchestration: {
    workflowDefinitions: Array<{
      workflowSteps: string;
      decisionPoints: string;
      humanTasks: string;
      errorPaths: string;
    }>;
  };
  eventsNotifications: {
    eventDefinitions: Array<{
      eventType: string;
      triggerConditions: string;
      payloadStructure: string;
    }>;
  };
  uiTechnicalRequirements: {
    screenDefinitions: Array<{
      screenName: string;
      userInteractions: string;
      dataDisplayRequirements: string;
    }>;
    componentRequirements: Array<{
      componentName: string;
      functionality: string;
      dataRequirements: string;
    }>;
  };
  performanceScale: {
    expectedVolume: string;
    growthProjections: Array<{
      timeframe: string;
      projectedGrowth: string;
      storageGrowthRate: string;
      hotStorageRequirement: string;
    }>;
  };
  testingQuality: {
    testScenarios: Array<{
      scenarioName: string;
      testSteps: string;
    }>;
    validationChecks: string;
  };
  risksMitigations: {
    identifiedRisks: Array<{
      riskDescription: string;
      identifiedBy: 'Product' | 'Technology' | 'Other';
      mitigation: string;
    }>;
  };
  openQuestions: Array<{
    question: string;
    impact: string;
    answer?: string;
    answeredBy?: string;
    answeredDate?: string;
  }>;
}

export interface CreateFeatureRequirementsInput {
  metadata: {
    feature: string;
    purpose: string;
    status: 'Draft' | 'Review' | 'Approved' | 'Final';
    created?: string;
  };
  basicInfo: {
    description: string;
    priority: 'Low' | 'Medium' | 'High' | 'Critical';
    tags?: string[];
  };
  [key: string]: unknown;
}

export interface UpdateFeatureRequirementsInput {
  [key: string]: unknown;
}

export interface ClientResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface ConnectionConfig {
  command?: string;
  args?: string[];
  timeout?: number;
  env?: Record<string, string>;
}

export interface ToolResponse {
  content: Array<{
    type: 'text';
    text: string;
  }>;
  isError?: boolean;
}

// Business Rule Document types
export interface BusinessRuleDocument {
  _id?: string;
  metadata: {
    documentName: string;
    productInitiative: string;
    status: 'Draft' | 'Review' | 'Approved' | 'Final';
    owner: string;
    createdDate?: string;
    lastModified?: string;
  };
  scopeDefinition: {
    problemStatement: string;
    scopeDescription: string;
    outOfScope?: string[];
    targetUsers: string[];
  };
  businessRequirements: {
    functionalRequirements: string[];
    nonFunctionalRequirements?: string[];
    acceptanceCriteria: string[];
    constraints?: string[];
  };
  additionalContext?: {
    dependencies?: string[];
    assumptions?: string[];
    risks?: string[];
  };
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CreateBusinessRuleDocumentInput {
  metadata: {
    documentName: string;
    productInitiative: string;
    status: 'Draft' | 'Review' | 'Approved' | 'Final';
    owner: string;
    createdDate?: string;
    lastModified?: string;
  };
  scopeDefinition: {
    problemStatement: string;
    scopeDescription: string;
    outOfScope?: string[];
    targetUsers: string[];
  };
  businessRequirements: {
    functionalRequirements: string[];
    nonFunctionalRequirements?: string[];
    acceptanceCriteria: string[];
    constraints?: string[];
  };
  additionalContext?: {
    dependencies?: string[];
    assumptions?: string[];
    risks?: string[];
  };
  [key: string]: unknown;
}

export interface UpdateBusinessRuleDocumentInput {
  [key: string]: unknown;
}

// Product Requirements Types
export interface ProductRequirement {
  id: string;
  metadata: {
    productName: string;
    purpose: string;
    targetRelease?: string;
    status: 'Draft' | 'Review' | 'Approved' | 'Final';
    owner: string;
    created?: string;
    lastModified?: string;
  };
  productDefinition: {
    problemStatement: string;
    solutionOverview: string;
    targetUsers: string[];
    valueProposition?: string;
  };
  userStories?: {
    epics?: Array<{
      title: string;
      description: string;
      userStories?: string[];
    }>;
    acceptanceCriteria?: string[];
  };
  businessRequirements?: {
    businessGoals?: string[];
    successMetrics?: Array<{
      metric: string;
      target: string;
      timeframe?: string;
    }>;
    constraints?: string[];
  };
  userExperience?: {
    userJourneys?: Array<{
      journeyName: string;
      steps: string[];
      painPoints?: string[];
    }>;
    designPrinciples?: string[];
  };
  technicalConsiderations?: {
    platformRequirements?: string[];
    integrationRequirements?: string[];
    performanceRequirements?: string[];
    securityRequirements?: string[];
  };
  stakeholders?: {
    primaryStakeholders?: Array<{
      name: string;
      role: string;
      responsibility?: string;
    }>;
    communicationPlan?: string;
  };
  risks?: {
    identifiedRisks?: Array<{
      riskDescription: string;
      probability: 'Low' | 'Medium' | 'High';
      impact: 'Low' | 'Medium' | 'High';
      mitigation: string;
    }>;
  };
}

export interface CreateProductRequirementsInput {
  metadata: {
    productName: string;
    purpose: string;
    targetRelease?: string;
    status: 'Draft' | 'Review' | 'Approved' | 'Final';
    owner: string;
    created?: string;
    lastModified?: string;
  };
  productDefinition: {
    problemStatement: string;
    solutionOverview: string;
    targetUsers: string[];
    valueProposition?: string;
  };
  userStories?: {
    epics?: Array<{
      title: string;
      description: string;
      userStories?: string[];
    }>;
    acceptanceCriteria?: string[];
  };
  businessRequirements?: {
    businessGoals?: string[];
    successMetrics?: Array<{
      metric: string;
      target: string;
      timeframe?: string;
    }>;
    constraints?: string[];
  };
  userExperience?: {
    userJourneys?: Array<{
      journeyName: string;
      steps: string[];
      painPoints?: string[];
    }>;
    designPrinciples?: string[];
  };
  technicalConsiderations?: {
    platformRequirements?: string[];
    integrationRequirements?: string[];
    performanceRequirements?: string[];
    securityRequirements?: string[];
  };
  stakeholders?: {
    primaryStakeholders?: Array<{
      name: string;
      role: string;
      responsibility?: string;
    }>;
    communicationPlan?: string;
  };
  risks?: {
    identifiedRisks?: Array<{
      riskDescription: string;
      probability: 'Low' | 'Medium' | 'High';
      impact: 'Low' | 'Medium' | 'High';
      mitigation: string;
    }>;
  };
  [key: string]: unknown; // Added for MCP SDK compatibility
}

export interface UpdateProductRequirementsInput {
  metadata?: Partial<ProductRequirement['metadata']>;
  productDefinition?: Partial<ProductRequirement['productDefinition']>;
  userStories?: Partial<ProductRequirement['userStories']>;
  businessRequirements?: Partial<ProductRequirement['businessRequirements']>;
  userExperience?: Partial<ProductRequirement['userExperience']>;
  technicalConsiderations?: Partial<
    ProductRequirement['technicalConsiderations']
  >;
  stakeholders?: Partial<ProductRequirement['stakeholders']>;
  risks?: Partial<ProductRequirement['risks']>;
  [key: string]: unknown; // Added for MCP SDK compatibility
}
