import { Injectable, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import type { CreateTechnicalRequirementDto } from '../dto/create-technical-requirement.dto';
import {
  TechnicalRequirementsStorageService,
  type StoredTechnicalRequirement,
} from './technical-requirements-storage.service';
import { TechnicalRequirement } from '../entities/technical-requirement.entity';
import { InitiativeResourcesService } from '../../initiative-resources/services/initiative-resources.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class TechnicalRequirementsService {
  constructor(
    private readonly fileStorage: TechnicalRequirementsStorageService,
    @InjectRepository(TechnicalRequirement)
    private readonly technicalRequirementRepository: Repository<TechnicalRequirement>,
    private readonly initiativeResourcesService: InitiativeResourcesService
  ) {}

  async create(
    createDto: CreateTechnicalRequirementDto & { initiativeId?: string }
  ): Promise<StoredTechnicalRequirement> {
    const saved = await this.fileStorage.create(createDto);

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

      const dbEntity = this.technicalRequirementRepository.create({
        id: uuidv4(),
        name: 'Technical requirements document',
        description: 'Technical requirements document',
        fileId: saved.id,
        initiativeId: createDto.initiativeId,
      });

      await this.technicalRequirementRepository.save(dbEntity);
    }

    return saved;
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

  async findByInitiativeId(
    initiativeId: string
  ): Promise<TechnicalRequirement[]> {
    return this.technicalRequirementRepository.find({
      where: { initiativeId },
    });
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
    // Remove database entity
    const dbEntity = await this.technicalRequirementRepository.findOne({
      where: { fileId: id },
    });
    if (dbEntity) {
      await this.technicalRequirementRepository.remove(dbEntity);
    }

    const deleted = await this.fileStorage.delete(id);
    if (!deleted) {
      throw new NotFoundException(
        `Technical requirement with ID ${id} not found`
      );
    }
  }
}
