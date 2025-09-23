import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateBusinessRuleDocumentDto } from '../dto/create-business-rule-document.dto';
import {
  BusinessRuleDocumentsStorageService,
  type StoredBusinessRuleDocument,
} from './business-rule-documents-storage.service';

@Injectable()
export class BusinessRuleDocumentsService {
  constructor(
    private readonly storageService: BusinessRuleDocumentsStorageService
  ) {}

  async create(
    createDto: CreateBusinessRuleDocumentDto
  ): Promise<StoredBusinessRuleDocument> {
    return this.storageService.create(createDto);
  }

  async findAll(): Promise<StoredBusinessRuleDocument[]> {
    return this.storageService.findAll();
  }

  async findOne(id: string): Promise<StoredBusinessRuleDocument> {
    const document = await this.storageService.findById(id);
    if (!document) {
      throw new NotFoundException(
        `Business rule document with ID ${id} not found`
      );
    }
    return document;
  }

  async update(
    id: string,
    updateDto: Partial<CreateBusinessRuleDocumentDto>
  ): Promise<StoredBusinessRuleDocument> {
    const existing = await this.storageService.findById(id);
    if (!existing) {
      throw new NotFoundException(
        `Business rule document with ID ${id} not found`
      );
    }

    const updated = await this.storageService.update(id, updateDto);
    if (!updated) {
      throw new NotFoundException(
        `Business rule document with ID ${id} not found`
      );
    }

    return updated;
  }

  async remove(id: string): Promise<void> {
    const deleted = await this.storageService.delete(id);
    if (!deleted) {
      throw new NotFoundException(
        `Business rule document with ID ${id} not found`
      );
    }
  }
}
