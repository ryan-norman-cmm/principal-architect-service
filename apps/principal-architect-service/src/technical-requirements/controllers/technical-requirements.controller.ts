import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  NotFoundException,
} from '@nestjs/common';
import type { TechnicalRequirementsService } from '../services/technical-requirements.service';
import type { CreateTechnicalRequirementDto } from '../dto/create-technical-requirement.dto';
import type { UpdateTechnicalRequirementDto } from '../dto/update-technical-requirement.dto';

@Controller('technical-requirements')
export class TechnicalRequirementsController {
  constructor(
    private readonly technicalRequirementsService: TechnicalRequirementsService
  ) {}

  @Post()
  create(@Body() createTechnicalRequirementDto: CreateTechnicalRequirementDto) {
    return this.technicalRequirementsService.create(
      createTechnicalRequirementDto
    );
  }

  @Get()
  findAll(@Query('projectId') projectId?: string) {
    return this.technicalRequirementsService.findAll(projectId);
  }

  @Get('by-feature/:feature')
  findByFeature(@Param('feature') feature: string) {
    return this.technicalRequirementsService.findByFeature(feature);
  }

  @Get('by-status/:status')
  findByStatus(@Param('status') status: string) {
    return this.technicalRequirementsService.findByStatus(status);
  }

  @Get('by-priority/:priority')
  findByPriority(@Param('priority') priority: string) {
    return this.technicalRequirementsService.findByPriority(priority);
  }

  @Get('by-requirement-status/:requirementStatus')
  findByRequirementStatus(
    @Param('requirementStatus') requirementStatus: string
  ) {
    return this.technicalRequirementsService.findByRequirementStatus(
      requirementStatus
    );
  }

  @Get('with-risks')
  findWithRisks() {
    return this.technicalRequirementsService.findWithRisks();
  }

  @Get('with-open-questions')
  findWithOpenQuestions() {
    return this.technicalRequirementsService.findWithOpenQuestions();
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
    @Body() updateTechnicalRequirementDto: UpdateTechnicalRequirementDto
  ) {
    const requirement = await this.technicalRequirementsService.update(
      id,
      updateTechnicalRequirementDto
    );
    if (!requirement) {
      throw new NotFoundException('Technical requirement not found');
    }
    return requirement;
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    const requirement = await this.technicalRequirementsService.remove(id);
    if (!requirement) {
      throw new NotFoundException('Technical requirement not found');
    }
    return requirement;
  }
}
