import { Injectable, NotFoundException } from '@nestjs/common';
import { ProductRequirementsFileStorage } from './storage/product-requirements-file.storage';
import {
  CreateProductRequirementsDto,
  UpdateProductRequirementsDto,
} from './dto';
import type { ProductRequirementsDocument } from '@principal-architect-service/product-requirements-models';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ProductRequirementsService {
  constructor(private readonly storage: ProductRequirementsFileStorage) {}

  async create(
    createDto: CreateProductRequirementsDto
  ): Promise<ProductRequirementsDocument> {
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

    return this.storage.save(productRequirement);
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

  async update(
    id: string,
    updateDto: UpdateProductRequirementsDto
  ): Promise<ProductRequirementsDocument> {
    const existing = await this.storage.findById(id);
    if (!existing) {
      throw new NotFoundException(
        `Product requirement with ID ${id} not found`
      );
    }

    const updated = await this.storage.update(
      id,
      updateDto as Partial<ProductRequirementsDocument>
    );
    if (!updated) {
      throw new NotFoundException(
        `Product requirement with ID ${id} not found`
      );
    }

    return updated;
  }

  async remove(id: string): Promise<void> {
    const deleted = await this.storage.delete(id);
    if (!deleted) {
      throw new NotFoundException(
        `Product requirement with ID ${id} not found`
      );
    }
  }
}
