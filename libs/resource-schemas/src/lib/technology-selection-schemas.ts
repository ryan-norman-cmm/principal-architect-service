/**
 * Minimal schema for creating technology selections
 * Only requires essential fields for quick capture
 */
export const minimalTechnologySelectionCreateSchema = {
  type: 'object',
  required: ['category', 'name', 'version', 'rationale', 'decisionDate'],
  properties: {
    category: {
      type: 'string',
      enum: [
        'language',
        'framework',
        'library',
        'database',
        'cloud-service',
        'tool',
        'platform',
        'other',
      ],
      description: 'Category of technology',
    },
    name: {
      type: 'string',
      minLength: 1,
      maxLength: 255,
      description: 'Name of the technology',
    },
    version: {
      type: 'string',
      maxLength: 50,
      description: 'Version of the technology (e.g., 15.0, 18.2.0)',
    },
    rationale: {
      type: 'string',
      minLength: 50,
      description:
        'Rationale for selecting this technology (minimum 50 characters)',
    },
    decisionDate: {
      type: 'string',
      format: 'date',
      description: 'Date when the decision was made (YYYY-MM-DD)',
    },
    alternatives: {
      type: 'array',
      items: {
        type: 'object',
        required: ['name', 'version', 'rejectionReason'],
        properties: {
          name: {
            type: 'string',
            description: 'Name of alternative technology',
          },
          version: {
            type: 'string',
            description: 'Version of alternative',
          },
          rejectionReason: {
            type: 'string',
            description: 'Why this alternative was rejected',
          },
        },
      },
      description: 'Alternative technologies considered (optional)',
    },
    references: {
      type: 'array',
      items: {
        type: 'string',
      },
      description: 'Reference URLs for documentation (optional)',
    },
  },
};

/**
 * Full update schema for technology selections
 * All fields are optional for partial updates
 */
export const technologySelectionUpdateSchema = {
  type: 'object',
  properties: {
    category: {
      type: 'string',
      enum: [
        'language',
        'framework',
        'library',
        'database',
        'cloud-service',
        'tool',
        'platform',
        'other',
      ],
      description: 'Category of technology',
    },
    name: {
      type: 'string',
      minLength: 1,
      maxLength: 255,
      description: 'Name of the technology',
    },
    version: {
      type: 'string',
      maxLength: 50,
      description: 'Version of the technology',
    },
    rationale: {
      type: 'string',
      minLength: 50,
      description: 'Rationale for selecting this technology',
    },
    decisionDate: {
      type: 'string',
      format: 'date',
      description: 'Date when the decision was made (YYYY-MM-DD)',
    },
    alternatives: {
      type: 'array',
      items: {
        type: 'object',
        required: ['name', 'version', 'rejectionReason'],
        properties: {
          name: {
            type: 'string',
            description: 'Name of alternative technology',
          },
          version: {
            type: 'string',
            description: 'Version of alternative',
          },
          rejectionReason: {
            type: 'string',
            description: 'Why this alternative was rejected',
          },
        },
      },
      description: 'Alternative technologies considered',
    },
    references: {
      type: 'array',
      items: {
        type: 'string',
      },
      description: 'Reference URLs for documentation',
    },
  },
};
