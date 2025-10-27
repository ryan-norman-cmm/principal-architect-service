import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { TechnologySelection } from '../entities/technology-selection.entity';
import { CreateTechnologySelectionDto } from '../dto/create-technology-selection.dto';
import { UpdateTechnologySelectionDto } from '../dto/update-technology-selection.dto';
import { DeprecateTechnologySelectionDto } from '../dto/deprecate-technology-selection.dto';
import { TechnologyCategory } from '../enums/technology-category.enum';

@Injectable()
export class TechnologySelectionsService {
  constructor(
    @InjectRepository(TechnologySelection)
    private readonly repository: Repository<TechnologySelection>
  ) {}

  async create(
    dto: CreateTechnologySelectionDto
  ): Promise<TechnologySelection> {
    const selection = this.repository.create(dto);
    return this.repository.save(selection);
  }

  async findAll(): Promise<TechnologySelection[]> {
    return this.repository.find({
      order: { updatedAt: 'DESC' },
    });
  }

  async findByCategory(
    category: TechnologyCategory
  ): Promise<TechnologySelection[]> {
    return this.repository.find({
      where: { category },
      order: { updatedAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<TechnologySelection> {
    const selection = await this.repository.findOne({ where: { id } });
    if (!selection) {
      throw new NotFoundException(
        `Technology selection with ID "${id}" not found`
      );
    }
    return selection;
  }

  async update(
    id: string,
    dto: UpdateTechnologySelectionDto
  ): Promise<TechnologySelection> {
    const selection = await this.findOne(id);
    Object.assign(selection, dto);
    return this.repository.save(selection);
  }

  async deprecate(
    id: string,
    dto: DeprecateTechnologySelectionDto
  ): Promise<TechnologySelection> {
    const selection = await this.findOne(id);
    selection.isDeprecated = true;
    if (dto.replacementId) {
      selection.replacementId = dto.replacementId;
    }
    return this.repository.save(selection);
  }

  async remove(id: string): Promise<void> {
    const selection = await this.findOne(id);
    await this.repository.remove(selection);
  }

  async search(keyword: string): Promise<TechnologySelection[]> {
    const searchPattern = `%${keyword}%`;
    return this.repository.find({
      where: [
        { name: Like(searchPattern) },
        { rationale: Like(searchPattern) },
      ],
      order: { updatedAt: 'DESC' },
    });
  }
}
