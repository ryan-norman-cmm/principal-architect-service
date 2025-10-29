export interface ADRProblemStatement {
  need: string;
  challenge: string;
  decisionRequired: string;
  successCriteria: {
    userMetrics?: string[];
    technicalMetrics?: string[];
    businessMetrics?: string[];
  };
  constraints: {
    timeline?: string[];
    technical?: string[];
    policy?: string[];
  };
}
