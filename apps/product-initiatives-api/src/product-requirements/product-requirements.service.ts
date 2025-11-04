import { Injectable, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ProductRequirementsFileStorage } from './storage/product-requirements-file.storage';
import { ProductRequirement } from './entities/product-requirement.entity';
import { InitiativeResourcesService } from '../initiative-resources/services/initiative-resources.service';
import {
  CreateProductRequirementsDto,
  UpdateProductRequirementsDto,
} from './dto';
import type { ProductRequirementsDocument } from '@product-initiatives-api/product-requirements-models';
import { v4 as uuidv4 } from 'uuid';
import {
  ProductRequirementsConfluencePublisherService,
  PublishResult,
} from './services/product-requirements-confluence-publisher.service';

@Injectable()
export class ProductRequirementsService {
  constructor(
    private readonly storage: ProductRequirementsFileStorage,
    @InjectRepository(ProductRequirement)
    private readonly productRequirementRepository: Repository<ProductRequirement>,
    private readonly initiativeResourcesService: InitiativeResourcesService,
    private readonly confluencePublisher: ProductRequirementsConfluencePublisherService
  ) {}

  async create(
    createDto: CreateProductRequirementsDto & { initiativeId: string }
  ): Promise<ProductRequirementsDocument> {
    // Validate parent initiative exists
    const initiative = await this.initiativeResourcesService.findOne(
      createDto.initiativeId
    );
    if (!initiative) {
      throw new NotFoundException(
        `Initiative with ID ${createDto.initiativeId} not found`
      );
    }

    const id = uuidv4();
    const now = new Date().toISOString().split('T')[0];

    const productRequirement: ProductRequirementsDocument & { _id: string } = {
      _id: id,
      ...createDto,
      project_metadata: {
        ...createDto.project_metadata,
        created_date: createDto.project_metadata.created_date || now,
        last_modified: now,
      },
    };

    // Save to file storage first
    const savedDoc = await this.storage.save(productRequirement);

    // Create database entity to track association
    const dbEntity = this.productRequirementRepository.create({
      id: uuidv4(),
      name: createDto.project_metadata?.project_name || 'Unnamed',
      description: createDto.feature_summary?.description || null,
      fileId: id,
      initiativeId: createDto.initiativeId,
    });

    await this.productRequirementRepository.save(dbEntity);

    return savedDoc;
  }

  async findAll(): Promise<ProductRequirementsDocument[]> {
    return this.storage.findAll();
  }

  async findOne(id: string): Promise<ProductRequirementsDocument> {
    const productRequirement = await this.storage.findById(id);
    if (!productRequirement) {
      throw new NotFoundException(
        `Product requirement with ID ${id} not found`
      );
    }
    return productRequirement;
  }

  async findByInitiativeId(
    initiativeId: string
  ): Promise<ProductRequirement[]> {
    return this.productRequirementRepository.find({
      where: { initiativeId },
    });
  }

  async update(
    id: string,
    updateDto: UpdateProductRequirementsDto & {
      confluencePageUrl?: string;
      confluenceSpaceKey?: string;
    }
  ): Promise<ProductRequirementsDocument> {
    const existing = await this.storage.findById(id);
    if (!existing) {
      throw new NotFoundException(
        `Product requirement with ID ${id} not found`
      );
    }

    // Extract Confluence metadata fields
    const { confluencePageUrl, confluenceSpaceKey, ...documentUpdates } =
      updateDto;

    // Update document content if there are any document fields
    let updated: ProductRequirementsDocument;
    if (Object.keys(documentUpdates).length > 0) {
      const result = await this.storage.update(
        id,
        documentUpdates as Partial<ProductRequirementsDocument>
      );
      if (!result) {
        throw new NotFoundException(
          `Product requirement with ID ${id} not found`
        );
      }
      updated = result;
    } else {
      updated = existing;
    }

    // Update entity metadata if Confluence fields are provided
    if (confluencePageUrl !== undefined || confluenceSpaceKey !== undefined) {
      const dbEntity = await this.productRequirementRepository.findOne({
        where: { fileId: id },
      });

      if (dbEntity) {
        if (confluencePageUrl !== undefined) {
          dbEntity.confluencePageUrl = confluencePageUrl;
        }
        if (confluenceSpaceKey !== undefined) {
          dbEntity.confluenceSpaceKey = confluenceSpaceKey;
        }
        await this.productRequirementRepository.save(dbEntity);
      }
    }

    return updated;
  }

  async remove(id: string): Promise<void> {
    // Remove database entity
    const dbEntity = await this.productRequirementRepository.findOne({
      where: { fileId: id },
    });
    if (dbEntity) {
      await this.productRequirementRepository.remove(dbEntity);
    }

    // Remove file
    const deleted = await this.storage.delete(id);
    if (!deleted) {
      throw new NotFoundException(
        `Product requirement with ID ${id} not found`
      );
    }
  }

  async publishToConfluence(id: string): Promise<PublishResult> {
    // Find the database entity to get the entity ID
    const dbEntity = await this.productRequirementRepository.findOne({
      where: { fileId: id },
    });

    if (!dbEntity) {
      throw new NotFoundException(
        `Product requirement with ID ${id} not found`
      );
    }

    return this.confluencePublisher.publish(dbEntity.id);
  }
}
