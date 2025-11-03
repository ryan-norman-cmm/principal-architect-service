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
 * Creates a basic release breakdown with at least one release.
 * Use update to add more releases, detailed validation metrics, and technical surface details.
 */
export const minimalInitiativeReleasesCreateSchema = {
  type: 'object',
  required: ['metadata', 'release_overview', 'releases'],
  properties: {
    metadata: {
      type: 'object',
      required: [
        'initiative_name',
        'initiative_id',
        'total_releases',
        'target_release',
      ],
      properties: {
        initiative_name: {
          type: 'string',
          description: 'Name of the Initiative',
        },
        initiative_id: {
          type: 'string',
          description: 'Tracking ID for Initiative (e.g., INIT-001, FEAT-123)',
        },
        total_releases: {
          type: 'integer',
          description:
            'Total number of Initiative Releases in this breakdown (minimum 1)',
          minimum: 1,
        },
        target_release: {
          type: 'string',
          description: 'Target release (e.g., MVP Phase 1, Q2 2025)',
        },
        created: {
          type: 'string',
          format: 'date',
          description:
            'Creation date (YYYY-MM-DD, optional - will be auto-generated)',
        },
      },
    },
    release_overview: {
      type: 'object',
      required: ['summary_table'],
      properties: {
        summary_table: {
          type: 'array',
          description:
            'High-level release overview - at least one release entry required',
          minItems: 1,
          items: {
            type: 'object',
            required: [
              'release_id',
              'name',
              'sequence_number',
              'priority_score',
              'user_capability',
              'category',
            ],
            properties: {
              release_id: {
                type: 'string',
                pattern: '^REL-[0-9]{3}$',
                description:
                  'Unique release identifier (e.g., REL-001, REL-002)',
              },
              name: {
                type: 'string',
                maxLength: 100,
                description:
                  'Clear, user-outcome focused release name (max 100 chars)',
              },
              sequence_number: {
                type: 'integer',
                description: 'Delivery order (1 = first, 2 = second, etc.)',
                minimum: 1,
              },
              priority_score: {
                type: 'number',
                minimum: 0,
                maximum: 10,
                description: 'Composite priority score (0-10 scale)',
              },
              user_capability: {
                type: 'string',
                maxLength: 100,
                description:
                  'One sentence - what users can now do (max 100 chars)',
              },
              category: {
                type: 'string',
                enum: ['MVP', 'CONDITIONAL', 'DEFER'],
                description: 'Delivery priority category',
              },
              dependencies: {
                type: 'string',
                description:
                  "Brief dependency summary (e.g., 'REL-001', 'None - Foundation', optional)",
              },
            },
          },
        },
        key_insights: {
          type: 'object',
          description: 'Optional insights - can be added later via update',
          properties: {
            fastest_path: {
              type: 'string',
              description: 'Quickest route to core value delivery (optional)',
            },
            optional_enhancements: {
              type: 'array',
              items: {
                type: 'string',
              },
              description:
                'Conditional/deferred releases and what they add (optional)',
            },
          },
        },
      },
    },
    releases: {
      type: 'array',
      description:
        'Detailed release definitions - at least one required, add more details via update',
      minItems: 1,
      items: {
        type: 'object',
        required: [
          'release_id',
          'name',
          'category',
          'priority_score',
          'value_summary',
          'scope',
          'validation',
        ],
        properties: {
          release_id: {
            type: 'string',
            pattern: '^REL-[0-9]{3}$',
            description: 'Unique release identifier (must match summary_table)',
          },
          name: {
            type: 'string',
            maxLength: 100,
            description:
              'Clear, user-outcome focused release name (must match summary_table)',
          },
          category: {
            type: 'string',
            enum: ['MVP', 'CONDITIONAL', 'DEFER'],
            description:
              'Delivery priority category (must match summary_table)',
          },
          priority_score: {
            type: 'number',
            minimum: 0,
            maximum: 10,
            description: 'Composite priority score (must match summary_table)',
          },
          value_summary: {
            type: 'string',
            maxLength: 200,
            description:
              'One sentence - what user value is delivered (max 200 chars)',
          },
          scope: {
            type: 'object',
            required: ['user_capabilities'],
            properties: {
              user_capabilities: {
                type: 'array',
                minItems: 1,
                items: {
                  type: 'string',
                },
                description:
                  'Specific things users can now do - at least one required',
              },
            },
          },
          validation: {
            type: 'object',
            required: ['hypothesis', 'metrics'],
            properties: {
              hypothesis: {
                type: 'string',
                maxLength: 300,
                description: 'Primary hypothesis being tested (max 300 chars)',
              },
              metrics: {
                type: 'array',
                minItems: 1,
                items: {
                  type: 'object',
                  required: ['metric', 'target', 'frequency'],
                  properties: {
                    metric: {
                      type: 'string',
                      description: 'Name of the metric',
                    },
                    target: {
                      type: 'string',
                      description: 'Target value or percentage',
                    },
                    frequency: {
                      type: 'string',
                      enum: ['daily', 'weekly', 'end_of_release'],
                    },
                  },
                },
                description: 'At least one success metric required',
              },
            },
          },
          sequencing_rationale: {
            type: 'string',
            maxLength: 200,
            description:
              'Why this release is sequenced here - optional, 1 sentence max 200 chars',
          },
        },
      },
    },
  },
};
