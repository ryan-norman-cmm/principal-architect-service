import { Injectable } from '@nestjs/common';
import mongoose from 'mongoose';
import {
  createTechnicalRequirementSchema,
  type TechnicalRequirementDocument,
} from '../schemas/technical-requirement.schema';

@Injectable()
export class TechnicalRequirementsService {
  private modelPromise: Promise<
    mongoose.Model<TechnicalRequirementDocument>
  > | null = null;

  private async getModel(): Promise<
    mongoose.Model<TechnicalRequirementDocument>
  > {
    if (!this.modelPromise) {
      this.modelPromise = this.createModel();
    }
    return this.modelPromise;
  }

  private async createModel(): Promise<
    mongoose.Model<TechnicalRequirementDocument>
  > {
    // Get the dynamically generated schema
    const schema = await createTechnicalRequirementSchema();
    return mongoose.model<TechnicalRequirementDocument>(
      'TechnicalRequirement',
      schema
    );
  }

  async findOne(id: string): Promise<TechnicalRequirementDocument | null> {
    const Model = await this.getModel();
    return Model.findById(id).exec();
  }
}
