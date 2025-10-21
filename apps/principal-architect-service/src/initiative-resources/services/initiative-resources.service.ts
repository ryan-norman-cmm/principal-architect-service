import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InitiativeResource } from '../entities/initiative-resource.entity';
import {
  CreateInitiativeResourceDto,
  UpdateInitiativeResourceDto,
} from '../dto/create-initiative-resource.dto';

@Injectable()
export class InitiativeResourcesService {
  constructor(
    @InjectRepository(InitiativeResource)
    private readonly repository: Repository<InitiativeResource>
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
