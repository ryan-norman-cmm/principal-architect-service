// MCP Schemas using dynamic schema generation

import type { z } from 'zod';
import { SchemaRegistry } from '@principal-architect-service/technical-requirements-models';

// Dynamic schema exports - generated from JSON Schema
export const CreateTechnicalRequirementSchema = SchemaRegistry.getZodSchema(
  'TechnicalRequirement'
);
export const UpdateTechnicalRequirementSchema = (
  SchemaRegistry.getZodSchema(
    'TechnicalRequirement'
  ) as z.ZodObject<z.ZodRawShape>
).partial();

// Simple type exports using Zod inference
export type CreateTechnicalRequirementSchemaInput = z.infer<
  typeof CreateTechnicalRequirementSchema
>;
export type UpdateTechnicalRequirementSchemaInput = z.infer<
  typeof UpdateTechnicalRequirementSchema
>;
