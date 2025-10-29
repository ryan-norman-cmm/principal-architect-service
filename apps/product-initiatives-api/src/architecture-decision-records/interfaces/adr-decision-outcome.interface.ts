export interface ADRDecisionOutcome {
  selectedOption: string;
  justification: string[];
  stakeholders: {
    decisionMakers?: string[];
    consulted?: string[];
    informed?: string[];
  };
}
