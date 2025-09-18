// MCP Schemas using shared technical requirements models
// Phase 4: Migration to shared schema library

import {
  CreateTechnicalRequirementSchema,
  UpdateTechnicalRequirementSchema,
} from '@principal-architect-service/technical-requirements-models';

// Re-export schemas from shared library for MCP server use
export {
  CreateTechnicalRequirementSchema,
  UpdateTechnicalRequirementSchema,
};

// Re-export all schema types for backward compatibility
export type {
  CreateTechnicalRequirementSchemaInput,
  UpdateTechnicalRequirementSchemaInput,
  MetadataInput,
  ProblemContextInput,
  SecurityInput,
} from '@principal-architect-service/technical-requirements-models';
