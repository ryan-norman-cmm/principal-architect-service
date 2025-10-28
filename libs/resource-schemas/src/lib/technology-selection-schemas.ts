import technologySelectionsSchema from './schemas/technology-selections.schema.json';

/**
 * Full schema for technology selections
 * Imported from JSON schema file
 */
export const technologySelectionsFullSchema = technologySelectionsSchema;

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
    usageGuidelines: {
      type: 'object',
      properties: {
        whenToUse: {
          type: 'array',
          items: { type: 'string' },
          description: 'Scenarios where this technology is appropriate',
        },
        whenNotToUse: {
          type: 'array',
          items: { type: 'string' },
          description: 'Scenarios where this technology should be avoided',
        },
        gettingStarted: {
          type: 'string',
          description: 'Quick start guide or setup instructions',
        },
        bestPractices: {
          type: 'array',
          items: { type: 'string' },
          description: 'Key best practices for using this technology',
        },
        commonPitfalls: {
          type: 'array',
          items: { type: 'string' },
          description: 'Common mistakes to avoid',
        },
        exampleUseCases: {
          type: 'array',
          items: { type: 'string' },
          description: 'Real-world examples from codebase or projects',
        },
      },
      description: 'Guidance on when and how to use this technology (optional)',
    },
    resources: {
      type: 'object',
      properties: {
        documentation: {
          type: 'array',
          items: { type: 'string' },
          description: 'URLs to official documentation',
        },
        training: {
          type: 'array',
          items: { type: 'string' },
          description: 'URLs to training materials, courses, tutorials',
        },
        onboarding: {
          type: 'array',
          items: { type: 'string' },
          description: 'URLs to onboarding guides and quickstarts',
        },
        communityResources: {
          type: 'array',
          items: { type: 'string' },
          description: 'URLs to community forums, Slack channels, etc.',
        },
      },
      description:
        'Training and documentation resources for this technology (optional)',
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
    usageGuidelines: {
      type: 'object',
      properties: {
        whenToUse: {
          type: 'array',
          items: { type: 'string' },
          description: 'Scenarios where this technology is appropriate',
        },
        whenNotToUse: {
          type: 'array',
          items: { type: 'string' },
          description: 'Scenarios where this technology should be avoided',
        },
        gettingStarted: {
          type: 'string',
          description: 'Quick start guide or setup instructions',
        },
        bestPractices: {
          type: 'array',
          items: { type: 'string' },
          description: 'Key best practices for using this technology',
        },
        commonPitfalls: {
          type: 'array',
          items: { type: 'string' },
          description: 'Common mistakes to avoid',
        },
        exampleUseCases: {
          type: 'array',
          items: { type: 'string' },
          description: 'Real-world examples from codebase or projects',
        },
      },
      description: 'Guidance on when and how to use this technology',
    },
    resources: {
      type: 'object',
      properties: {
        documentation: {
          type: 'array',
          items: { type: 'string' },
          description: 'URLs to official documentation',
        },
        training: {
          type: 'array',
          items: { type: 'string' },
          description: 'URLs to training materials, courses, tutorials',
        },
        onboarding: {
          type: 'array',
          items: { type: 'string' },
          description: 'URLs to onboarding guides and quickstarts',
        },
        communityResources: {
          type: 'array',
          items: { type: 'string' },
          description: 'URLs to community forums, Slack channels, etc.',
        },
      },
      description: 'Training and documentation resources for this technology',
    },
  },
};
