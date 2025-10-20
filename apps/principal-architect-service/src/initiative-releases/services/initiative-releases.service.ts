import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateInitiativeReleaseDto } from '../dto/create-initiative-release.dto';
import {
  InitiativeReleasesStorageService,
  type StoredInitiativeRelease,
} from './initiative-releases-storage.service';

@Injectable()
export class InitiativeReleasesService {
  constructor(private readonly fileStorage: InitiativeReleasesStorageService) {}

  async create(
    createDto: CreateInitiativeReleaseDto
  ): Promise<StoredInitiativeRelease> {
    return this.fileStorage.create(createDto);
  }

  async findAll(): Promise<StoredInitiativeRelease[]> {
    return this.fileStorage.findAll();
  }

  async findOne(id: string): Promise<StoredInitiativeRelease> {
    const release = await this.fileStorage.findById(id);
    if (!release) {
      throw new NotFoundException(`Initiative release with ID ${id} not found`);
    }
    return release;
  }

  async update(
    id: string,
    updateDto: Partial<CreateInitiativeReleaseDto>
  ): Promise<StoredInitiativeRelease> {
    const existing = await this.fileStorage.findById(id);
    if (!existing) {
      throw new NotFoundException(`Initiative release with ID ${id} not found`);
    }

    const updated = await this.fileStorage.update(id, updateDto);
    if (!updated) {
      throw new NotFoundException(`Initiative release with ID ${id} not found`);
    }

    return updated;
  }

  async remove(id: string): Promise<void> {
    const deleted = await this.fileStorage.delete(id);
    if (!deleted) {
      throw new NotFoundException(`Initiative release with ID ${id} not found`);
    }
  }
}
