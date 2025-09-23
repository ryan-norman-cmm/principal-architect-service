import { Injectable, NotFoundException } from '@nestjs/common';
import { ProductRequirementsFileStorage } from './storage/product-requirements-file.storage';
import {
  CreateProductRequirementsDto,
  UpdateProductRequirementsDto,
} from './dto';
import { ProductRequirement } from './interfaces/product-requirement.interface';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ProductRequirementsService {
  constructor(private readonly storage: ProductRequirementsFileStorage) {}

  async create(
    createDto: CreateProductRequirementsDto
  ): Promise<ProductRequirement> {
    const id = uuidv4();
    const now = new Date().toISOString().split('T')[0];

    const productRequirement: ProductRequirement = {
      id,
      ...createDto,
      metadata: {
        ...createDto.metadata,
        created: createDto.metadata.created || now,
        lastModified: createDto.metadata.lastModified || now,
      },
    };

    return this.storage.save(productRequirement);
  }

  async findAll(): Promise<ProductRequirement[]> {
    return this.storage.findAll();
  }

  async findOne(id: string): Promise<ProductRequirement> {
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
  ): Promise<ProductRequirement> {
    const existing = await this.storage.findById(id);
    if (!existing) {
      throw new NotFoundException(
        `Product requirement with ID ${id} not found`
      );
    }

    const updated = await this.storage.update(
      id,
      updateDto as Partial<ProductRequirement>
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
