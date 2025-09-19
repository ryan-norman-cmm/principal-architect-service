// Generated Mongoose Schema for Technical Requirements
// This file is generated from the shared schema registry

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { Document } from 'mongoose';
import type { SchemaRegistry } from '@principal-architect-service/technical-requirements-models';
import type { z } from 'zod';

// Get the type from our generated schema
type TechnicalRequirementType = z.infer<
  ReturnType<typeof SchemaRegistry.getZodSchema>
>;

export type TechnicalRequirementDocument = TechnicalRequirement & Document;

@Schema({ timestamps: true })
export class TechnicalRequirement implements Partial<TechnicalRequirementType> {
  @Prop({ type: Object, required: true })
  metadata!: unknown;

  @Prop({ type: [String], required: true })
  assumptions!: string[];

  @Prop({ type: Object, required: true })
  problemSolutionContext!: unknown;

  @Prop({ type: Object, required: true })
  securityAuthentication!: unknown;

  @Prop({ type: Object, required: true })
  serviceDependencies!: unknown;

  @Prop({ type: Object, required: true })
  healthcareStandards!: unknown;

  @Prop({ type: Object, required: true })
  workflowOrchestration!: unknown;

  @Prop({ type: Object, required: true })
  eventsNotifications!: unknown;

  @Prop({ type: Object, required: true })
  uiTechnicalRequirements!: unknown;

  @Prop({ type: Object, required: true })
  performanceScale!: unknown;

  @Prop({ type: Object, required: true })
  testingQuality!: unknown;

  @Prop({ type: Object, required: true })
  risksMitigations!: unknown;

  @Prop({ type: Object, required: true })
  openQuestions!: unknown;
}

export const TechnicalRequirementSchema =
  SchemaFactory.createForClass(TechnicalRequirement);
