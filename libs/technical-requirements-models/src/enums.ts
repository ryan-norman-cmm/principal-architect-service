// Technical Requirements Enums - Shared across API and MCP

// Core priority and status enums
export enum Priority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export enum Status {
  DRAFT = 'draft',
  REVIEW = 'review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  ARCHIVE = 'archive',
}

// Extended enums for comprehensive requirements
export enum RequirementStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  REVISION_REQUIRED = 'revisionRequired',
}

export enum AssumptionCategory {
  TECHNICAL = 'technical',
  BUSINESS = 'business',
  INTEGRATION = 'integration',
  DATA = 'data',
  SECURITY = 'security',
}

export enum RiskLevel {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export enum AccessLevel {
  READ = 'read',
  WRITE = 'write',
  DELETE = 'delete',
  ADMIN = 'admin',
}

export enum HttpMethod {
  GET = 'GET',
  POST = 'POST',
  PUT = 'PUT',
  DELETE = 'DELETE',
  PATCH = 'PATCH',
}

export enum IntegrationType {
  EXTERNAL = 'external',
  ACQUISITION = 'acquisition',
  LEGACY = 'legacy',
}

export enum ApiType {
  REST = 'rest',
  KAFKA = 'kafka',
  WEBHOOK = 'webhook',
}

export enum FhirOperationType {
  FHIR_SEARCH = 'FHIR Search',
  FHIR_READ = 'FHIR Read',
  FHIR_OPERATION = 'FHIR Operation',
  FHIR_CREATE = 'FHIR Create',
  FHIR_UPDATE = 'FHIR Update',
  FHIR_DELETE = 'FHIR Delete',
}

export enum WorkflowType {
  SERVICE_TASK = 'Service Task',
  SEQUENTIAL = 'Sequential',
  PARALLEL = 'Parallel',
  EVENT_DRIVEN = 'Event-Driven',
}

export enum ErrorStrategy {
  RETRY = 'retry',
  FALLBACK = 'fallback',
  ABORT = 'abort',
  COMPENSATE = 'compensate',
}

export enum EventInteraction {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  READ = 'read',
}

export enum EventReliability {
  AT_LEAST_ONCE = 'At-Least-Once',
  AT_MOST_ONCE = 'At-Most-Once',
  EXACTLY_ONCE = 'Exactly-Once',
}

export enum TestType {
  HAPPY_PATH = 'Happy Path',
  FAILURE_SCENARIO = 'Failure Scenario',
  EDGE_CASE = 'Edge Case',
  PERFORMANCE_TEST = 'Performance Test',
}

export enum TestPriority {
  CRITICAL = 'critical',
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
}

export enum Impact {
  CRITICAL = 'critical',
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
}

export enum Probability {
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
}

export enum RiskStatus {
  OPEN = 'open',
  IN_PROGRESS = 'inProgress',
  MITIGATED = 'mitigated',
  ACCEPTED = 'accepted',
}

export enum SizingImpact {
  LARGE = 'large',
  MEDIUM = 'medium',
  SMALL = 'small',
}