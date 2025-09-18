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
  PERFORMANCE = 'performance',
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
  REST = 'rest',
  GRAPHQL = 'graphql',
  WEBSOCKET = 'websocket',
  MESSAGING = 'messaging',
}

export enum ApiType {
  REST = 'rest',
  GRAPHQL = 'graphql',
  SOAP = 'soap',
  GRPC = 'grpc',
}

export enum FhirOperationType {
  READ = 'read',
  SEARCH = 'search',
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
}

export enum WorkflowType {
  SEQUENTIAL = 'sequential',
  PARALLEL = 'parallel',
  CONDITIONAL = 'conditional',
}

export enum ErrorStrategy {
  RETRY = 'retry',
  FALLBACK = 'fallback',
  FAIL_FAST = 'fail_fast',
  IGNORE = 'ignore',
}

export enum EventInteraction {
  SYNCHRONOUS = 'synchronous',
  ASYNCHRONOUS = 'asynchronous',
}

export enum EventReliability {
  AT_MOST_ONCE = 'at_most_once',
  AT_LEAST_ONCE = 'at_least_once',
  EXACTLY_ONCE = 'exactly_once',
}

export enum TestType {
  UNIT = 'unit',
  INTEGRATION = 'integration',
  E2E = 'e2e',
  PERFORMANCE = 'performance',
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
  IN_PROGRESS = 'in_progress',
  RESOLVED = 'resolved',
  ACCEPTED = 'accepted',
}

export enum SizingImpact {
  NONE = 'none',
  MINOR = 'minor',
  MODERATE = 'moderate',
  SIGNIFICANT = 'significant',
  MAJOR = 'major',
}
