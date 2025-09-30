import { Injectable, NotFoundException } from '@nestjs/common';
import type { EpicVerticalSlicesDocument } from '@principal-architect-service/epic-vertical-slices-models';
import {
  EpicVerticalSlicesStorageService,
  type StoredEpicVerticalSlices,
} from './epic-vertical-slices-storage.service';

@Injectable()
export class EpicVerticalSlicesService {
  constructor(private readonly storage: EpicVerticalSlicesStorageService) {}

  async create(
    createDoc: EpicVerticalSlicesDocument
  ): Promise<StoredEpicVerticalSlices> {
    return this.storage.create(createDoc);
  }

  async findAll(): Promise<StoredEpicVerticalSlices[]> {
    return this.storage.findAll();
  }

  async findOne(id: string): Promise<StoredEpicVerticalSlices> {
    const doc = await this.storage.findById(id);
    if (!doc) {
      throw new NotFoundException(
        `Epic vertical slices with ID ${id} not found`
      );
    }
    return doc;
  }

  async update(
    id: string,
    updateDoc: Partial<EpicVerticalSlicesDocument>
  ): Promise<StoredEpicVerticalSlices> {
    const existing = await this.storage.findById(id);
    if (!existing) {
      throw new NotFoundException(
        `Epic vertical slices with ID ${id} not found`
      );
    }

    const updated = await this.storage.update(id, updateDoc);
    if (!updated) {
      throw new NotFoundException(
        `Epic vertical slices with ID ${id} not found`
      );
    }

    return updated;
  }

  async remove(id: string): Promise<void> {
    const deleted = await this.storage.delete(id);
    if (!deleted) {
      throw new NotFoundException(
        `Epic vertical slices with ID ${id} not found`
      );
    }
  }
}
