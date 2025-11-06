// Technical Estimates TypeScript Interfaces
// Maps to schemas/technical-estimates.schema.json

// ============================================================================
// Main Document Interface
// ============================================================================

export interface TechnicalEstimatesDocument {
  _id?: string;
  metadata: Metadata;
  securityAuthentication: SecurityAuthentication;
  serviceDependencies: ServiceDependencies;
  healthcareStandards: HealthcareStandards;
  workflowOrchestration: WorkflowOrchestration;
  eventsNotifications: EventsNotifications;
  uiTechnicalRequirements: UiTechnicalRequirements;
  performanceScale: PerformanceScale;
  testingQuality: TestingQuality;
  platformCapabilities: PlatformCapabilities;
  summary: Summary;
  assumptions: Assumptions;
  criticalPath: CriticalPathItem[];
  notes?: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

// ============================================================================
// Metadata Section
// ============================================================================

export interface Metadata {
  feature: string;
  purpose: string;
  targetRelease: string;
  status: 'Draft' | 'Review' | 'Approved' | 'Final';
  created: string; // date format
  technicalLead: string;
  productManager: string;
  estimator: string;
  confluenceSummaryPageUrl?: string; // Optional Confluence URL for summary page
  confluencePageUrl?: string; // Optional Confluence URL for detailed technical estimates page
}

// ============================================================================
// Security Authentication Section
// ============================================================================

export interface SecurityAuthentication {
  oauth2Scopes: EstimationItem[];
  roleBasedAccessControls: EstimationItem[];
  subtotalWeeks: number;
}

// ============================================================================
// Service Dependencies Section
// ============================================================================

export interface ServiceDependencies {
  internalServicesFHIR?: EstimationItem[];
  internalServicesNonFHIR?: EstimationItem[];
  externalIntegrationsOutgoing?: IntegrationItem[];
  externalIntegrationsIncoming?: IntegrationItem[];
  subgraphQueries?: GraphqlItem[];
  subgraphMutations?: GraphqlItem[];
  subtotalWeeks: number;
}

// ============================================================================
// Healthcare Standards Section
// ============================================================================

export interface HealthcareStandards {
  fhirResourceProfiles: FhirProfileItem[];
  subtotalWeeks: number;
}

// ============================================================================
// Workflow Orchestration Section
// ============================================================================

export interface WorkflowOrchestration {
  bpmWorkflows: WorkflowItem[];
  subtotalWeeks: number;
}

// ============================================================================
// Events Notifications Section
// ============================================================================

export interface EventsNotifications {
  eventPublishersFHIR?: EventItem[];
  eventPublishersNonFHIR?: EventItem[];
  eventConsumers?: EventItem[];
  notificationDelivery?: NotificationItem[];
  subtotalWeeks: number;
}

// ============================================================================
// UI Technical Requirements Section
// ============================================================================

export interface UiTechnicalRequirements {
  screens: UiScreenItem[];
  components: UiComponentItem[];
  documentGeneration?: DocumentItem[];
  subtotalWeeks: number;
}

// ============================================================================
// Performance Scale Section
// ============================================================================

export interface PerformanceScale {
  performanceOptimizations: PerformanceItem[];
  dataMigrationArchival: MigrationItem[];
  subtotalWeeks: number;
}

// ============================================================================
// Testing Quality Section
// ============================================================================

export interface TestingQuality {
  featureE2ETests: TestItem[];
  smokeTests: TestItem[];
  monitoringAlerting: MonitorItem[];
  subtotalWeeks: number;
}

// ============================================================================
// Platform Capabilities Section
// ============================================================================

export interface PlatformCapabilities {
  platformServicesSetup: PlatformServiceItem[];
  subtotalWeeks: number;
}

// ============================================================================
// Summary Section
// ============================================================================

export interface Summary {
  totalsByCategory: CategoryTotal[];
  grandTotalWeeks: number;
}

export interface CategoryTotal {
  category: string;
  weeks: number;
}

// ============================================================================
// Assumptions Section
// ============================================================================

export interface Assumptions {
  keyAssumptions: KeyAssumption[];
  externalDependencies: ExternalDependency[];
  openQuestions: OpenQuestion[];
}

export interface KeyAssumption {
  assumption: string;
  validated: boolean;
}

export interface ExternalDependency {
  dependency: string;
  impact: string;
  resolved: boolean;
}

export interface OpenQuestion {
  question: string;
  potentialImpact: string;
  estimatedAdditionalWeeks?: string;
}

// ============================================================================
// Critical Path Section
// ============================================================================

export interface CriticalPathItem {
  item: string;
  weeks: number;
  blocker: string;
  priority?: number;
}

// ============================================================================
// Shared Estimation Types
// ============================================================================

export interface EstimationItem {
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
}

export interface IntegrationItem extends EstimationItem {
  endpointAdapter?: string;
  system?: string;
}

export interface GraphqlItem {
  name: string;
  dataSource: 'FHIR' | 'Non-FHIR';
  type: 'New' | 'Enhancement' | 'Existing';
  complexity: 'Low' | 'Medium' | 'High' | 'Critical';
  devWeeks: number;
  qaWeeks: number;
  deployWeeks: number;
  totalWeeks: number;
}

export interface FhirProfileItem extends EstimationItem {
  profileName?: string;
  fhirResource?: string;
  profileType?: 'US Core' | 'Custom' | 'IG' | 'Standard';
}

export interface WorkflowItem {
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
}

export interface EventItem extends EstimationItem {
  eventTopicName?: string;
  eventEntity?: string;
}

export interface NotificationItem extends EstimationItem {
  templateName?: string;
  channel?: 'SMS' | 'Email' | 'Fax' | 'In-App' | 'External';
}

export interface UiScreenItem {
  screenName: string;
  screenPurpose: string;
  type: 'New' | 'Enhancement' | 'Existing';
  complexity: 'Low' | 'Medium' | 'High' | 'Critical';
  devWeeks: number;
  qaWeeks: number;
  deployWeeks?: number;
  totalWeeks: number;
}

export interface UiComponentItem extends EstimationItem {
  componentName?: string;
  componentPurpose?: string;
}

export interface DocumentItem extends EstimationItem {
  documentName?: string;
  documentType?: 'CSV' | 'Word' | 'PDF' | 'Image' | 'Other';
}

export interface PerformanceItem extends EstimationItem {
  componentName?: string;
  optimizationType?: 'Caching' | 'Indexing' | 'Query Optimization' | 'Other';
}

export interface MigrationItem extends EstimationItem {
  migrationName?: string;
  migrationType?: 'Data Migration' | 'Archival Setup' | 'Other';
}

export interface TestItem {
  name: string;
  testScope: string;
  type: 'New' | 'Enhancement' | 'Existing';
  complexity: 'Low' | 'Medium' | 'High' | 'Critical';
  devWeeks: number;
  deployWeeks?: number;
  multiplier?: number;
  totalWeeks: number;
}

export interface MonitorItem {
  monitorName: string;
  monitoringType: 'APM' | 'External Integration' | 'Custom';
  type: 'New' | 'Enhancement' | 'Existing';
  complexity: 'Low' | 'Medium' | 'High' | 'Critical';
  devWeeks: number;
  deployWeeks: number;
  multiplier: number;
  totalWeeks: number;
}

export interface PlatformServiceItem {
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
}
