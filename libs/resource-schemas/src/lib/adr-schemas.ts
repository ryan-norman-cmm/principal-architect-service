/**
 * Minimal schema for creating Architecture Decision Records (ADRs)
 * Only requires essential fields for quick capture
 */
export const minimalADRCreateSchema = {
  type: 'object',
  required: ['title', 'overview', 'problemStatement', 'options'],
  properties: {
    title: {
      type: 'string',
      minLength: 10,
      maxLength: 255,
      description: 'Title of the ADR (minimum 10 characters)',
    },
    status: {
      type: 'string',
      enum: ['draft', 'under_review', 'approved', 'rejected', 'superseded'],
      description: 'Status of the ADR (defaults to draft)',
    },
    overview: {
      type: 'object',
      required: [
        'businessDrivers',
        'strategicAlignment',
        'owner',
        'priority',
        'description',
      ],
      properties: {
        businessDrivers: {
          type: 'array',
          items: { type: 'string' },
          minItems: 1,
          description: 'Business drivers for this decision',
        },
        strategicAlignment: {
          type: 'array',
          items: { type: 'string' },
          minItems: 1,
          description: 'Strategic alignment areas',
        },
        owner: {
          type: 'string',
          description: 'Owner of this ADR (e.g., @username)',
        },
        priority: {
          type: 'string',
          enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
          description: 'Priority level',
        },
        description: {
          type: 'string',
          minLength: 50,
          description: 'Overview description (minimum 50 characters)',
        },
      },
    },
    problemStatement: {
      type: 'object',
      required: ['need', 'challenge', 'decisionRequired'],
      properties: {
        need: {
          type: 'string',
          minLength: 30,
          description: 'The need being addressed (minimum 30 characters)',
        },
        challenge: {
          type: 'string',
          minLength: 30,
          description: 'The challenge or problem (minimum 30 characters)',
        },
        decisionRequired: {
          type: 'string',
          minLength: 10,
          description: 'The decision required (minimum 10 characters)',
        },
        successCriteria: {
          type: 'object',
          description: 'Success criteria for the decision',
        },
        constraints: {
          type: 'object',
          description: 'Constraints affecting the decision',
        },
      },
    },
    options: {
      type: 'array',
      minItems: 2,
      items: {
        type: 'object',
        required: [
          'optionIndex',
          'name',
          'overview',
          'keyBenefits',
          'keyRisks',
        ],
        properties: {
          optionIndex: {
            type: 'integer',
            minimum: 1,
            description: 'Sequential index of the option (1-based)',
          },
          name: {
            type: 'string',
            minLength: 3,
            description: 'Name of the option',
          },
          overview: {
            type: 'string',
            minLength: 20,
            description: 'Overview of this option (minimum 20 characters)',
          },
          keyBenefits: {
            type: 'array',
            items: { type: 'string' },
            minItems: 1,
            description: 'Key benefits of this option',
          },
          keyRisks: {
            type: 'array',
            items: { type: 'string' },
            minItems: 1,
            description: 'Key risks of this option',
          },
        },
      },
      description: 'Alternative options considered (minimum 2 required)',
    },
    evaluationCriteria: {
      type: 'object',
      description:
        'Criteria used to evaluate options. Supports both new format (with weight, description, and per-option assessments with ratings) and legacy format (simple string values)',
      additionalProperties: {
        oneOf: [
          {
            type: 'string',
            description:
              'Legacy format: simple string value (e.g., "high_weight")',
          },
          {
            type: 'object',
            description: 'New format: structured criteria with ratings',
            required: ['weight', 'options'],
            properties: {
              weight: {
                type: 'string',
                enum: ['High', 'Medium', 'Low'],
                description: 'Importance weight of this criteria',
              },
              description: {
                type: 'string',
                description: 'Optional description of the criteria',
              },
              options: {
                type: 'object',
                description: 'Assessment for each option',
                additionalProperties: {
                  type: 'object',
                  required: ['assessment', 'rating'],
                  properties: {
                    assessment: {
                      type: 'string',
                      description: 'Detailed assessment text',
                    },
                    rating: {
                      type: 'string',
                      enum: ['good', 'okay', 'bad', 'evaluate'],
                      description:
                        'Rating indicating how well this option meets the criteria. Use "evaluate" when more investigation is needed',
                    },
                  },
                },
              },
            },
          },
        ],
      },
      examples: [
        {
          // Legacy format example
          timeToMarket: 'high_weight',
          technicalRisk: 'medium_weight',
        },
        {
          // New format example using option indices
          performance: {
            weight: 'High',
            description: 'System performance and latency requirements',
            options: {
              1: {
                assessment: 'Excellent - handles 10k req/s with auto-scaling',
                rating: 'good',
              },
              2: {
                assessment: 'Good - handles 5k req/s but limited scaling',
                rating: 'okay',
              },
            },
          },
          cost: {
            weight: 'Medium',
            options: {
              1: {
                assessment: 'High - $100k initial, $10k/month operational',
                rating: 'bad',
              },
              2: {
                assessment: 'Low - $50k initial, $5k/month operational',
                rating: 'good',
              },
            },
          },
        },
      ],
    },
    decisionOutcome: {
      type: 'object',
      properties: {
        selectedOption: {
          type: 'string',
          description: 'The option that was selected',
        },
        justification: {
          type: 'string',
          description: 'Justification for the selection',
        },
        stakeholders: {
          type: 'array',
          items: { type: 'string' },
          description: 'Stakeholders who approved the decision',
        },
      },
      description: 'Decision outcome (optional until approved)',
    },
    relatedInformation: {
      type: 'object',
      properties: {
        dependencies: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              dependency: { type: 'string' },
              details: { type: 'string' },
              status: { type: 'string' },
            },
          },
          description: 'Dependencies for this decision',
        },
        references: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              reference: { type: 'string' },
              link: { type: 'string' },
              type: { type: 'string' },
            },
          },
          description: 'Reference materials',
        },
      },
      description: 'Related information and references (optional)',
    },
    implementationPlan: {
      type: 'object',
      properties: {
        phases: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              phase: { type: 'string' },
              description: { type: 'string' },
              deliverables: { type: 'array', items: { type: 'string' } },
              milestones: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    milestone: { type: 'string' },
                    dueDate: { type: 'string', format: 'date' },
                    status: { type: 'string' },
                  },
                },
              },
            },
          },
          description: 'Implementation phases',
        },
        responsibilities: {
          type: 'object',
          description: 'Team responsibilities',
        },
      },
      description: 'Implementation plan (optional)',
    },
    arbReview: {
      type: 'object',
      properties: {
        reviewDate: {
          type: 'string',
          format: 'date',
          description: 'ARB review date',
        },
        attendees: {
          type: 'array',
          items: { type: 'string' },
          description: 'ARB attendees',
        },
        feedbackSummary: {
          type: 'string',
          description: 'Summary of ARB feedback',
        },
        requiredActions: {
          type: 'array',
          items: { type: 'string' },
          description: 'Required actions from ARB',
        },
        approval: {
          type: 'string',
          enum: ['APPROVED', 'CONDITIONAL', 'REJECTED', 'DEFERRED'],
          description: 'ARB approval status',
        },
      },
      description: 'Architecture Review Board review details (optional)',
    },
    decisionDate: {
      type: 'string',
      format: 'date',
      description: 'Date when the decision was finalized (optional)',
    },
    supersededBy: {
      type: 'string',
      description: 'ID of ADR that supersedes this one (if superseded)',
    },
    tags: {
      type: 'array',
      items: { type: 'string' },
      description: 'Tags for categorization (optional)',
    },
    confluencePageUrl: {
      type: ['string', 'null'],
      maxLength: 500,
      description:
        'URL of the Confluence page where this ADR is published (optional)',
    },
  },
};

/**
 * Full update schema for ADRs
 * All fields are optional for partial updates
 */
export const adrUpdateSchema = {
  type: 'object',
  properties: {
    ...minimalADRCreateSchema.properties,
  },
};
