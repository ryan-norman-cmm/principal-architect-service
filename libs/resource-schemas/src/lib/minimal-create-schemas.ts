/**
 * Minimal Create Schemas for CRUD Operations
 *
 * These schemas define the minimum required fields for creating resources.
 * After creation, users should use the update operation to add comprehensive
 * details like integrations, workflows, detailed requirements, etc.
 *
 * Philosophy: Create with essential info, enhance with update.
 */

/**
 * Minimal schema for creating technical requirements
 * Only requires basic identification and metadata
 */
export const minimalTechnicalRequirementsCreateSchema = {
  type: 'object',
  required: ['metadata', 'basicInfo'],
  properties: {
    metadata: {
      type: 'object',
      required: ['feature', 'purpose', 'status', 'created'],
      properties: {
        feature: {
          type: 'string',
          description: 'Name of the feature being specified',
        },
        purpose: {
          type: 'string',
          description: 'Purpose of this technical specification',
        },
        targetRelease: {
          type: 'string',
          description: 'Target release version (optional)',
        },
        status: {
          type: 'string',
          enum: ['Draft', 'Review', 'Approved', 'Final'],
          description: 'Status of the specification',
        },
        created: {
          type: 'string',
          format: 'date',
          description: 'Creation date (YYYY-MM-DD)',
        },
        technicalLead: {
          type: 'string',
          description: 'Technical lead for this feature (optional)',
        },
        productManager: {
          type: 'string',
          description: 'Product manager for this feature (optional)',
        },
      },
    },
    basicInfo: {
      type: 'object',
      required: ['description', 'priority'],
      properties: {
        description: {
          type: 'string',
          description: 'Brief description of what needs to be built',
        },
        priority: {
          type: 'string',
          enum: ['Low', 'Medium', 'High', 'Critical'],
          description: 'Priority level',
        },
        tags: {
          type: 'array',
          items: { type: 'string' },
          description: 'Tags for categorization (optional)',
        },
      },
    },
  },
};

/**
 * Minimal schema for creating product requirements
 * Only requires basic project metadata and feature summary
 * MUST be associated with an initiative via initiativeId
 */
export const minimalProductRequirementsCreateSchema = {
  type: 'object',
  required: ['initiativeId', 'project_metadata', 'feature_summary'],
  properties: {
    initiativeId: {
      type: 'string',
      description: 'UUID of the product initiative this requirement belongs to',
      pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$',
    },
    project_metadata: {
      type: 'object',
      required: ['feature_name', 'product_manager', 'status', 'created_date'],
      properties: {
        feature_name: {
          type: 'string',
          description: 'Name of the feature',
        },
        product_manager: {
          type: 'string',
          description: 'Product manager responsible',
        },
        technical_lead: {
          type: 'string',
          description: 'Technical lead (optional)',
        },
        status: {
          type: 'string',
          enum: ['Draft', 'Review', 'Approved', 'Final'],
          description: 'Status of the requirements',
        },
        created_date: {
          type: 'string',
          format: 'date',
          description: 'Creation date (YYYY-MM-DD)',
        },
      },
    },
    feature_summary: {
      type: 'object',
      required: ['brief_description', 'value_proposition'],
      properties: {
        brief_description: {
          type: 'string',
          description: 'Brief description of the feature',
        },
        value_proposition: {
          type: 'string',
          description: 'Value proposition and business impact',
        },
        success_criteria: {
          type: 'array',
          items: { type: 'string' },
          description: 'Success criteria (optional)',
        },
      },
    },
  },
};

/**
 * Minimal schema for creating business rule documents
 * Only requires basic document metadata and overview
 */
export const minimalBusinessRuleDocumentsCreateSchema = {
  type: 'object',
  required: ['document_metadata', 'overview'],
  properties: {
    document_metadata: {
      type: 'object',
      required: ['document_name', 'product_initiative', 'status', 'owner'],
      properties: {
        document_name: {
          type: 'string',
          description: 'Name of the business rule document',
        },
        product_initiative: {
          type: 'string',
          description: 'Associated product initiative',
        },
        status: {
          type: 'string',
          enum: ['Draft', 'Review', 'Approved', 'Final'],
          description: 'Document status',
        },
        owner: {
          type: 'string',
          description: 'Document owner',
        },
        created_date: {
          type: 'string',
          format: 'date',
          description: 'Creation date (YYYY-MM-DD, optional)',
        },
      },
    },
    overview: {
      type: 'object',
      required: ['problem_statement', 'scope_description'],
      properties: {
        problem_statement: {
          type: 'string',
          description: 'Problem statement being addressed',
        },
        scope_description: {
          type: 'string',
          description: 'Scope of the business rules',
        },
        target_users: {
          type: 'array',
          items: { type: 'string' },
          description: 'Target users (optional)',
        },
      },
    },
  },
};

/**
 * Minimal schema for creating technical estimates
 * Only requires basic metadata and summary
 */
export const minimalTechnicalEstimatesCreateSchema = {
  type: 'object',
  required: ['metadata', 'summary'],
  properties: {
    metadata: {
      type: 'object',
      required: ['feature_name', 'status', 'created_date'],
      properties: {
        feature_name: {
          type: 'string',
          description: 'Name of the feature being estimated',
        },
        technical_lead: {
          type: 'string',
          description: 'Technical lead (optional)',
        },
        status: {
          type: 'string',
          enum: ['Draft', 'Review', 'Approved', 'Final'],
          description: 'Estimate status',
        },
        created_date: {
          type: 'string',
          format: 'date',
          description: 'Creation date (YYYY-MM-DD)',
        },
      },
    },
    summary: {
      type: 'object',
      required: ['total_story_points', 'confidence_level'],
      properties: {
        total_story_points: {
          type: 'number',
          description: 'Total estimated story points',
        },
        confidence_level: {
          type: 'string',
          enum: ['Low', 'Medium', 'High'],
          description: 'Confidence level in the estimate',
        },
        notes: {
          type: 'string',
          description: 'Additional notes (optional)',
        },
      },
    },
  },
};

/**
 * Minimal schema for creating initiative releases
 * Only requires basic metadata and release overview
 */
export const minimalInitiativeReleasesCreateSchema = {
  type: 'object',
  required: ['metadata', 'release_overview'],
  properties: {
    metadata: {
      type: 'object',
      required: ['initiative_name', 'status', 'created_date'],
      properties: {
        initiative_name: {
          type: 'string',
          description: 'Name of the initiative',
        },
        owner: {
          type: 'string',
          description: 'Initiative owner (optional)',
        },
        status: {
          type: 'string',
          enum: ['Planning', 'InProgress', 'Released', 'Cancelled'],
          description: 'Initiative status',
        },
        created_date: {
          type: 'string',
          format: 'date',
          description: 'Creation date (YYYY-MM-DD)',
        },
      },
    },
    release_overview: {
      type: 'object',
      required: ['description'],
      properties: {
        description: {
          type: 'string',
          description: 'Overview of the release initiative',
        },
        target_date: {
          type: 'string',
          format: 'date',
          description: 'Target release date (optional)',
        },
      },
    },
  },
};
