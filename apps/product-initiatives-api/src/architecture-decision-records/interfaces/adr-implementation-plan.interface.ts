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
