import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateTechnicalRequirementDto } from '../dto/create-technical-requirement.dto';
import {
  TechnicalRequirementsStorageService,
  type StoredTechnicalRequirement,
} from './technical-requirements-storage.service';

@Injectable()
export class TechnicalRequirementsService {
  constructor(
    private readonly fileStorage: TechnicalRequirementsStorageService
  ) {}

  async create(
    createDto: CreateTechnicalRequirementDto
  ): Promise<StoredTechnicalRequirement> {
    return this.fileStorage.create(createDto);
  }

  async findAll(): Promise<StoredTechnicalRequirement[]> {
    return this.fileStorage.findAll();
  }

  async findOne(id: string): Promise<StoredTechnicalRequirement> {
    const requirement = await this.fileStorage.findById(id);
    if (!requirement) {
      throw new NotFoundException(
        `Technical requirement with ID ${id} not found`
      );
    }
    return requirement;
  }

  async update(
    id: string,
    updateDto: Partial<CreateTechnicalRequirementDto>
  ): Promise<StoredTechnicalRequirement> {
    const existing = await this.fileStorage.findById(id);
    if (!existing) {
      throw new NotFoundException(
        `Technical requirement with ID ${id} not found`
      );
    }

    const updated = await this.fileStorage.update(id, updateDto);
    if (!updated) {
      throw new NotFoundException(
        `Technical requirement with ID ${id} not found`
      );
    }

    return updated;
  }

  async remove(id: string): Promise<void> {
    const deleted = await this.fileStorage.delete(id);
    if (!deleted) {
      throw new NotFoundException(
        `Technical requirement with ID ${id} not found`
      );
    }
  }
}
