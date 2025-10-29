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
