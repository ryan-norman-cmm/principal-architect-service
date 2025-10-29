/**
 * Resource Schemas
 *
 * JSON schema definitions for all product initiative resources.
 * Import schemas directly to use with validation and tool generation.
 */

import productRequirementsSchema from './schemas/product-requirements.schema.json';
import technicalRequirementsSchema from './schemas/technical-requirements.schema.json';
import businessRuleDocumentSchema from './schemas/business-rules-document.schema.json';
import technicalEstimatesSchema from './schemas/technical-estimates.schema.json';
import initiativeReleasesSchema from './schemas/initiative-releases.schema.json';
import initiativeResourcesSchema from './schemas/initiative-resources.schema.json';
import architectureDecisionRecordsSchema from './schemas/architecture-decision-records.schema.json';

// Export individual schemas for direct import
export { productRequirementsSchema };
export { technicalRequirementsSchema };
export { businessRuleDocumentSchema };
export { technicalEstimatesSchema };
export { initiativeReleasesSchema };
export { initiativeResourcesSchema };
export { architectureDecisionRecordsSchema };

// Export consolidated schemas object for convenience
export const schemas = {
  productRequirements: productRequirementsSchema,
  technicalRequirements: technicalRequirementsSchema,
  businessRuleDocument: businessRuleDocumentSchema,
  technicalEstimates: technicalEstimatesSchema,
  initiativeReleases: initiativeReleasesSchema,
  initiativeResources: initiativeResourcesSchema,
  architectureDecisionRecords: architectureDecisionRecordsSchema,
} as const;
