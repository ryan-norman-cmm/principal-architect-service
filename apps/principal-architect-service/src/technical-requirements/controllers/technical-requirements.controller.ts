import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { TechnicalRequirementsService } from '../services/technical-requirements.service';
import { CreateTechnicalRequirementDto } from '../dto/create-technical-requirement.dto';
import { ConfluenceService } from '@principal-architect-service/confluence-client';

@Controller('technical-requirements')
export class TechnicalRequirementsController {
  constructor(
    private readonly technicalRequirementsService: TechnicalRequirementsService,
    private readonly confluenceService: ConfluenceService
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createDto: CreateTechnicalRequirementDto) {
    return this.technicalRequirementsService.create(createDto);
  }

  @Get()
  findAll() {
    return this.technicalRequirementsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.technicalRequirementsService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateDto: Partial<CreateTechnicalRequirementDto>
  ) {
    return this.technicalRequirementsService.update(id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string): Promise<void> {
    return this.technicalRequirementsService.remove(id);
  }

  @Post(':id/publish-to-confluence')
  @HttpCode(HttpStatus.OK)
  async publishToConfluence(@Param('id') id: string) {
    const requirement = await this.technicalRequirementsService.findOne(id);
    if (!requirement) {
      throw new Error(`Technical requirement with ID ${id} not found`);
    }

    return this.confluenceService.publishTechnicalRequirements(requirement);
  }

  @Get('confluence/health')
  async checkConfluenceHealth() {
    const isConfigured = await this.confluenceService.isConfigured();
    const configuration = this.confluenceService.getConfiguration();

    return {
      configured: isConfigured,
      configuration,
      status: isConfigured ? 'healthy' : 'not configured',
    };
  }
}
