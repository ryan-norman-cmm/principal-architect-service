import { Injectable, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import type { CreateBusinessRuleDocumentDto } from '../dto/create-business-rule-document.dto';
import {
  BusinessRuleDocumentsStorageService,
  type StoredBusinessRuleDocument,
} from './business-rule-documents-storage.service';
import { BusinessRuleDocument } from '../entities/business-rule-document.entity';
import { InitiativeResourcesService } from '../../initiative-resources/services/initiative-resources.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class BusinessRuleDocumentsService {
  constructor(
    private readonly storageService: BusinessRuleDocumentsStorageService,
    @InjectRepository(BusinessRuleDocument)
    private readonly businessRuleDocumentRepository: Repository<BusinessRuleDocument>,
    private readonly initiativeResourcesService: InitiativeResourcesService
  ) {}

  async create(
    createDto: CreateBusinessRuleDocumentDto & { initiativeId?: string }
  ): Promise<StoredBusinessRuleDocument> {
    const saved = await this.storageService.create(createDto);

    // If initiativeId is provided, create database entity
    if (createDto.initiativeId) {
      const initiative = await this.initiativeResourcesService.findOne(
        createDto.initiativeId
      );
      if (!initiative) {
        throw new NotFoundException(
          `Initiative with ID ${createDto.initiativeId} not found`
        );
      }

      const dbEntity = this.businessRuleDocumentRepository.create({
        id: uuidv4(),
        name: 'Business rule document',
        description: 'Business rule document',
        fileId: saved.id,
        initiativeId: createDto.initiativeId,
      });

      await this.businessRuleDocumentRepository.save(dbEntity);
    }

    return saved;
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

  async findByInitiativeId(
    initiativeId: string
  ): Promise<BusinessRuleDocument[]> {
    return this.businessRuleDocumentRepository.find({
      where: { initiativeId },
    });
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
    // Remove database entity
    const dbEntity = await this.businessRuleDocumentRepository.findOne({
      where: { fileId: id },
    });
    if (dbEntity) {
      await this.businessRuleDocumentRepository.remove(dbEntity);
    }

    const deleted = await this.storageService.delete(id);
    if (!deleted) {
      throw new NotFoundException(
        `Business rule document with ID ${id} not found`
      );
    }
  }
}
