import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import type { TechnicalRequirementsService } from '../services/technical-requirements.service';
import type { CreateTechnicalRequirementDto } from '../dto/create-technical-requirement.dto';

@Controller('technical-requirements')
export class TechnicalRequirementsController {
  constructor(
    private readonly technicalRequirementsService: TechnicalRequirementsService
  ) {}

  @Post()
  async create(@Body() createDto: CreateTechnicalRequirementDto) {
    try {
      const requirement = await this.technicalRequirementsService.create(
        createDto
      );
      return requirement;
    } catch (error) {
      throw new BadRequestException(
        error instanceof Error ? error.message : 'Failed to create requirement'
      );
    }
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const requirement = await this.technicalRequirementsService.findOne(id);
    if (!requirement) {
      throw new NotFoundException('Technical requirement not found');
    }
    return requirement;
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateDto: Partial<CreateTechnicalRequirementDto>
  ) {
    try {
      const requirement = await this.technicalRequirementsService.update(
        id,
        updateDto
      );
      if (!requirement) {
        throw new NotFoundException('Technical requirement not found');
      }
      return requirement;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        error instanceof Error ? error.message : 'Failed to update requirement'
      );
    }
  }

  @Get('by-feature/:feature')
  async findByFeature(@Param('feature') feature: string) {
    try {
      const requirements =
        await this.technicalRequirementsService.findByFeature(feature);
      return requirements;
    } catch (error) {
      throw new BadRequestException(
        error instanceof Error ? error.message : 'Failed to search requirements'
      );
    }
  }
}
