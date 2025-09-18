// MCP Schemas using shared technical requirements models
// Phase 4: Migration to shared schema library

// Re-export schemas from shared library for MCP server use
export {
  CreateTechnicalRequirementSchema,
  UpdateTechnicalRequirementSchema,
  type CreateTechnicalRequirementSchemaInput,
  type UpdateTechnicalRequirementSchemaInput,
  type MetadataInput,
  type ProblemSolutionContextInput,
  type SecurityAuthenticationInput,
} from '@principal-architect-service/technical-requirements-models';

// Legacy type aliases for backward compatibility
export type ProblemContextInput = ProblemSolutionContextInput;
export type SecurityInput = SecurityAuthenticationInput;
