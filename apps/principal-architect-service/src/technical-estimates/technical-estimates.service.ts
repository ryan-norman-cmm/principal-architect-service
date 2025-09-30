import { Injectable, NotFoundException } from '@nestjs/common';
import { TechnicalEstimatesFileStorage } from './storage/technical-estimates-file.storage';
import { CreateTechnicalEstimateDto, UpdateTechnicalEstimateDto } from './dto';
import type { TechnicalEstimatesDocument } from '@principal-architect-service/technical-estimates-models';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class TechnicalEstimatesService {
  constructor(private readonly storage: TechnicalEstimatesFileStorage) {}

  async create(
    createDto: CreateTechnicalEstimateDto
  ): Promise<TechnicalEstimatesDocument> {
    const id = uuidv4();
    const now = new Date().toISOString().split('T')[0];

    const technicalEstimate: TechnicalEstimatesDocument & { _id: string } = {
      _id: id,
      ...createDto,
      metadata: {
        ...createDto.metadata,
        created: createDto.metadata.created || now,
      },
    };

    return this.storage.save(technicalEstimate);
  }

  async findAll(): Promise<TechnicalEstimatesDocument[]> {
    return this.storage.findAll();
  }

  async findOne(id: string): Promise<TechnicalEstimatesDocument> {
    const technicalEstimate = await this.storage.findById(id);
    if (!technicalEstimate) {
      throw new NotFoundException(`Technical estimate with ID ${id} not found`);
    }
    return technicalEstimate;
  }

  async update(
    id: string,
    updateDto: UpdateTechnicalEstimateDto
  ): Promise<TechnicalEstimatesDocument> {
    const existing = await this.storage.findById(id);
    if (!existing) {
      throw new NotFoundException(`Technical estimate with ID ${id} not found`);
    }

    const updated = await this.storage.update(
      id,
      updateDto as Partial<TechnicalEstimatesDocument>
    );
    if (!updated) {
      throw new NotFoundException(`Technical estimate with ID ${id} not found`);
    }

    return updated;
  }

  async remove(id: string): Promise<void> {
    const deleted = await this.storage.delete(id);
    if (!deleted) {
      throw new NotFoundException(`Technical estimate with ID ${id} not found`);
    }
  }
}
