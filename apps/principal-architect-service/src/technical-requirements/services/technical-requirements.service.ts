import { Injectable } from '@nestjs/common';
import mongoose from 'mongoose';
import {
  createTechnicalRequirementSchema,
  type TechnicalRequirementDocument,
} from '../schemas/technical-requirement.schema';
import type { CreateTechnicalRequirementDto } from '../dto/create-technical-requirement.dto';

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

  async create(
    createDto: CreateTechnicalRequirementDto
  ): Promise<TechnicalRequirementDocument> {
    const Model = await this.getModel();
    const requirement = new Model(createDto);
    return requirement.save();
  }

  async findOne(id: string): Promise<TechnicalRequirementDocument | null> {
    const Model = await this.getModel();
    return Model.findById(id).exec();
  }

  async update(
    id: string,
    updateDto: Partial<CreateTechnicalRequirementDto>
  ): Promise<TechnicalRequirementDocument | null> {
    const Model = await this.getModel();
    return Model.findByIdAndUpdate(id, updateDto, { new: true }).exec();
  }

  async findByFeature(
    feature: string
  ): Promise<TechnicalRequirementDocument[]> {
    const Model = await this.getModel();
    return Model.find({
      'metadata.feature': { $regex: feature, $options: 'i' },
    }).exec();
  }
}
