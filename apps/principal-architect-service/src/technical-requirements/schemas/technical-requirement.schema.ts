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
  metadata!: any;

  @Prop({ type: [String], required: true })
  assumptions!: string[];

  @Prop({ type: Object, required: true })
  problemSolutionContext!: any;

  @Prop({ type: Object, required: true })
  securityAuthentication!: any;

  @Prop({ type: Object, required: true })
  serviceDependencies!: any;

  @Prop({ type: Object, required: true })
  healthcareStandards!: any;

  @Prop({ type: Object, required: true })
  workflowOrchestration!: any;

  @Prop({ type: Object, required: true })
  eventsNotifications!: any;

  @Prop({ type: Object, required: true })
  uiTechnicalRequirements!: any;

  @Prop({ type: Object, required: true })
  performanceScale!: any;

  @Prop({ type: Object, required: true })
  testingQuality!: any;

  @Prop({ type: Object, required: true })
  risksMitigations!: any;

  @Prop({ type: Object, required: true })
  openQuestions!: any;
}

export const TechnicalRequirementSchema =
  SchemaFactory.createForClass(TechnicalRequirement);
