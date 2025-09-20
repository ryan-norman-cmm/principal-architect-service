// This file dynamically uses the DTOGenerator factory

import { SchemaRegistry } from '@principal-architect-service/technical-requirements-models';

// Factory function to get validation
export async function validateTechnicalRequirement(
  data: unknown
): Promise<unknown> {
  // Initialize schema registry
  await SchemaRegistry.initialize();

  // Use the generated validator
  const validator = SchemaRegistry.getValidator('TechnicalRequirement');
  return validator(data);
}

// Type definition (inferred from Zod schema)
export type CreateTechnicalRequirementDto = {
  metadata: {
    feature: string;
    purpose: string;
    status: 'Draft' | 'Review' | 'Approved' | 'Final';
    created?: string;
  };
  basicInfo: {
    description: string;
    priority: 'Low' | 'Medium' | 'High' | 'Critical';
    tags?: string[];
  };
};
