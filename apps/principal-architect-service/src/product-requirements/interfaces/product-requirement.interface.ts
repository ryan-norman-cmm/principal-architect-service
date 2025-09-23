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
