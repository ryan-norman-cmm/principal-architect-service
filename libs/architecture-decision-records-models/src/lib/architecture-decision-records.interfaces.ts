// ADR Status Enum
export enum ADRStatus {
  DRAFT = 'draft',
  UNDER_REVIEW = 'under_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  SUPERSEDED = 'superseded',
}

// ADR Overview Interface
export interface ADROverview {
  businessDrivers: string[];
  strategicAlignment: string[];
  scope?: string;
  owner: string;
  contributors?: string[];
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  dueDate?: string;
  approvalDate?: string;
  description: string;
}

// ADR Problem Statement Interface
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

// ADR Option Interface
export interface ADROption {
  name: string;
  overview: string;
  architectureDiagram?: string;
  keyBenefits: string[];
  keyRisks: string[];
}

// Evaluation Criteria Rating Enum
export enum CriteriaRating {
  GOOD = 'good',
  OKAY = 'okay',
  BAD = 'bad',
  EVALUATE = 'evaluate',
}

// Option Assessment Interface
export interface OptionAssessment {
  assessment: string;
  rating: CriteriaRating;
}

// Evaluation Criteria Interface (new format)
export interface EvaluationCriteria {
  weight: 'High' | 'Medium' | 'Low';
  description?: string;
  options: Record<string, OptionAssessment>;
}

// Evaluation Criteria Map Type (supports both new and legacy formats)
export type EvaluationCriteriaMap = Record<string, EvaluationCriteria | string>;

// ADR Decision Outcome Interface
export interface ADRDecisionOutcome {
  selectedOption: string;
  justification: string[];
  stakeholders: {
    decisionMakers?: string[];
    consulted?: string[];
    informed?: string[];
  };
}

// ADR ARB Review Interface
export interface ADRARBReview {
  receivedOn?: string;
  initialScreeningCompleted?: string;
  scheduledForReview?: string;
  additionalInfoRequested?: string;
  recommendations?: string;
  nextSteps?: string;
}

// ADR Implementation Plan Interface
export interface ADRImplementationPlan {
  keyMilestones?: Array<{
    milestone: string;
    description: string;
    targetDate: string;
    owner: string;
    status: string;
  }>;
  responsibilities?: Array<{
    team: string;
    responsibility: string;
    primaryOwner: string;
    startDate?: string;
    endDate?: string;
  }>;
}

// ADR Template Context for Confluence
export interface ADRTemplateContext {
  adrId: string;
  title: string;
  status: ADRStatus;
  overview: ADROverview;
  problemStatement: ADRProblemStatement;
  options: ADROption[];
  evaluationCriteria: EvaluationCriteriaMap | null;
  decisionOutcome: ADRDecisionOutcome | null;
  arbReview: ADRARBReview | null;
  implementationPlan: ADRImplementationPlan | null;
  relatedInformation: {
    dependencies?: Array<{
      dependency: string;
      details: string;
      status: string;
    }>;
    references?: Array<{ reference: string; link: string; type: string }>;
  } | null;
  tags: string[];
  decisionDate: Date | null;
  supersededBy: string | null;
  updatedAt: Date;
}
