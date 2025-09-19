// MCP Schemas using dynamic schema generation

import type { z } from 'zod';
import { SchemaRegistry } from '@principal-architect-service/technical-requirements-models';

// Initialize SchemaRegistry before using it
let schemasInitialized = false;

async function ensureSchemasInitialized() {
  if (!schemasInitialized) {
    await SchemaRegistry.initialize();
    schemasInitialized = true;
  }
}

// Lazy-loaded schema getters
export function getCreateTechnicalRequirementSchema() {
  return SchemaRegistry.getZodSchema('TechnicalRequirement');
}

export function getUpdateTechnicalRequirementSchema() {
  return (
    SchemaRegistry.getZodSchema(
      'TechnicalRequirement'
    ) as z.ZodObject<z.ZodRawShape>
  ).partial();
}

// Export initialization function
export { ensureSchemasInitialized };

// Type exports (these don't need the actual schemas)
export type CreateTechnicalRequirementSchemaInput = z.infer<
  ReturnType<typeof getCreateTechnicalRequirementSchema>
>;
export type UpdateTechnicalRequirementSchemaInput = z.infer<
  ReturnType<typeof getUpdateTechnicalRequirementSchema>
>;
