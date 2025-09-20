// This file dynamically uses the MongooseGenerator factory

import type { Document } from 'mongoose';
import { Schema } from 'mongoose';

// Temporary hardcoded schema for testing - TODO: Replace with dynamic generation
export async function createTechnicalRequirementSchema(): Promise<Schema> {
  const schemaDefinition = {
    metadata: {
      type: {
        feature: { type: String, required: true, minLength: 1, maxLength: 100 },
        purpose: {
          type: String,
          required: true,
          minLength: 10,
          maxLength: 300,
        },
        status: {
          type: String,
          required: true,
          enum: ['Draft', 'Review', 'Approved', 'Final'],
        },
        created: { type: String },
      },
      required: true,
    },
    basicInfo: {
      type: {
        description: {
          type: String,
          required: true,
          minLength: 20,
          maxLength: 500,
        },
        priority: {
          type: String,
          required: true,
          enum: ['Low', 'Medium', 'High', 'Critical'],
        },
        tags: [{ type: String, minLength: 1, maxLength: 50 }],
      },
      required: true,
    },
  };

  return new Schema(schemaDefinition, {
    timestamps: true,
    collection: 'technical-requirements',
  });
}

// Type definitions
export interface TechnicalRequirementDocument extends Document {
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
}

// Export a promise that resolves to the schema
export const TechnicalRequirementSchemaPromise =
  createTechnicalRequirementSchema();
