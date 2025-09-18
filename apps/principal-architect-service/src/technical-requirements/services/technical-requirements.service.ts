import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import {
  TechnicalRequirement,
  type TechnicalRequirementDocument,
} from '../schemas/technical-requirement.schema';
import type { CreateTechnicalRequirementDto } from '../dto/create-technical-requirement.dto';
import type { UpdateTechnicalRequirementDto } from '../dto/update-technical-requirement.dto';

@Injectable()
export class TechnicalRequirementsService {
  constructor(
    @InjectModel(TechnicalRequirement.name)
    private technicalRequirementModel: Model<TechnicalRequirementDocument>
  ) {}

  async create(
    createTechnicalRequirementDto: CreateTechnicalRequirementDto
  ): Promise<TechnicalRequirement> {
    return this.technicalRequirementModel.create(createTechnicalRequirementDto);
  }

  async findAll(projectId?: string): Promise<TechnicalRequirement[]> {
    const filter = projectId ? { projectId } : {};
    return this.technicalRequirementModel.find(filter).exec();
  }

  async findByFeature(feature: string): Promise<TechnicalRequirement[]> {
    return this.technicalRequirementModel
      .find({ 'metadata.feature': feature })
      .exec();
  }

  async findByStatus(status: string): Promise<TechnicalRequirement[]> {
    return this.technicalRequirementModel.find({ status }).exec();
  }

  async findByPriority(priority: string): Promise<TechnicalRequirement[]> {
    return this.technicalRequirementModel.find({ priority }).exec();
  }

  async findByRequirementStatus(
    requirementStatus: string
  ): Promise<TechnicalRequirement[]> {
    return this.technicalRequirementModel
      .find({ 'metadata.requirementStatus': requirementStatus })
      .exec();
  }

  async findWithRisks(): Promise<TechnicalRequirement[]> {
    return this.technicalRequirementModel
      .find({ risks: { $exists: true, $ne: [] } })
      .exec();
  }

  async findWithOpenQuestions(): Promise<TechnicalRequirement[]> {
    return this.technicalRequirementModel
      .find({ openQuestions: { $exists: true, $ne: [] } })
      .exec();
  }

  async findOne(id: string): Promise<TechnicalRequirement | null> {
    return this.technicalRequirementModel.findById(id).exec();
  }

  async update(
    id: string,
    updateTechnicalRequirementDto: UpdateTechnicalRequirementDto
  ): Promise<TechnicalRequirement | null> {
    return this.technicalRequirementModel
      .findByIdAndUpdate(id, updateTechnicalRequirementDto, { new: true })
      .exec();
  }

  async remove(id: string): Promise<TechnicalRequirement | null> {
    return this.technicalRequirementModel.findByIdAndDelete(id).exec();
  }
}
