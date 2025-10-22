import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InitiativeResource } from '../entities/initiative-resource.entity';
import {
  CreateInitiativeResourceDto,
  UpdateInitiativeResourceDto,
} from '../dto/create-initiative-resource.dto';
import { ProductRequirement } from '../../product-requirements/entities/product-requirement.entity';
import { TechnicalRequirement } from '../../technical-requirements/entities/technical-requirement.entity';
import { BusinessRuleDocument } from '../../business-rule-documents/entities/business-rule-document.entity';

@Injectable()
export class InitiativeResourcesService {
  constructor(
    @InjectRepository(InitiativeResource)
    private readonly repository: Repository<InitiativeResource>,
    @InjectRepository(ProductRequirement)
    private readonly productRequirementRepository: Repository<ProductRequirement>,
    @InjectRepository(TechnicalRequirement)
    private readonly technicalRequirementRepository: Repository<TechnicalRequirement>,
    @InjectRepository(BusinessRuleDocument)
    private readonly businessRuleDocumentRepository: Repository<BusinessRuleDocument>
  ) {}

  async create(dto: CreateInitiativeResourceDto): Promise<InitiativeResource> {
    const resource = this.repository.create(dto);
    return this.repository.save(resource);
  }

  async findAll(): Promise<InitiativeResource[]> {
    return this.repository.find({
      order: { updatedAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<InitiativeResource> {
    const resource = await this.repository.findOne({ where: { id } });
    if (!resource) {
      throw new NotFoundException(
        `Initiative resource with ID "${id}" not found`
      );
    }
    return resource;
  }

  async getAllResourcesForInitiative(initiativeId: string): Promise<{
    initiative: InitiativeResource;
    productRequirements: ProductRequirement[];
    technicalRequirements: TechnicalRequirement[];
    businessRuleDocuments: BusinessRuleDocument[];
  }> {
    // Verify initiative exists
    const initiative = await this.findOne(initiativeId);

    // Fetch all associated resources in parallel
    const [productRequirements, technicalRequirements, businessRuleDocuments] =
      await Promise.all([
        this.productRequirementRepository.find({
          where: { initiativeId },
        }),
        this.technicalRequirementRepository.find({
          where: { initiativeId },
        }),
        this.businessRuleDocumentRepository.find({
          where: { initiativeId },
        }),
      ]);

    return {
      initiative,
      productRequirements,
      technicalRequirements,
      businessRuleDocuments,
    };
  }

  async update(
    id: string,
    dto: UpdateInitiativeResourceDto
  ): Promise<InitiativeResource> {
    const resource = await this.findOne(id); // Throws NotFoundException if not found
    Object.assign(resource, dto);
    return this.repository.save(resource);
  }

  async remove(id: string): Promise<void> {
    const resource = await this.findOne(id); // Throws NotFoundException if not found
    await this.repository.remove(resource);
  }
}
