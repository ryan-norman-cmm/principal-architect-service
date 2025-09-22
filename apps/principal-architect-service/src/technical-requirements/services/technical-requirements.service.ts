import { Injectable } from '@nestjs/common';
import type { CreateTechnicalRequirementDto } from '../dto/create-technical-requirement.dto';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import {
  FileStorageService,
  type StoredTechnicalRequirement,
} from './file-storage.service';

@Injectable()
export class TechnicalRequirementsService {
  constructor(private readonly fileStorage: FileStorageService) {}

  async create(
    createDto: CreateTechnicalRequirementDto
  ): Promise<StoredTechnicalRequirement> {
    return this.fileStorage.create(createDto);
  }

  async findOne(id: string): Promise<StoredTechnicalRequirement | null> {
    return this.fileStorage.findOne(id);
  }

  async update(
    id: string,
    updateDto: Partial<CreateTechnicalRequirementDto>
  ): Promise<StoredTechnicalRequirement | null> {
    return this.fileStorage.update(id, updateDto);
  }
}
