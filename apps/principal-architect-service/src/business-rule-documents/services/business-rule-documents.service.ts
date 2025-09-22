import { Injectable } from '@nestjs/common';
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

  async findOne(id: string): Promise<StoredBusinessRuleDocument | null> {
    return this.storageService.findOne(id);
  }

  async update(
    id: string,
    updateDto: Partial<CreateBusinessRuleDocumentDto>
  ): Promise<StoredBusinessRuleDocument | null> {
    return this.storageService.update(id, updateDto);
  }
}
