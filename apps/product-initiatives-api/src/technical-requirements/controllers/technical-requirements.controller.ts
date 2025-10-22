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
  Query,
  UsePipes,
} from '@nestjs/common';
import { TechnicalRequirementsService } from '../services/technical-requirements.service';
import { CreateTechnicalRequirementDto } from '../dto/create-technical-requirement.dto';
import { ConfluenceService } from '@product-initiatives-api/confluence-client';
import { JsonSchemaValidationPipe } from '../../common/pipes/json-schema-validation.pipe';

@Controller('technical-requirements')
export class TechnicalRequirementsController {
  constructor(
    private readonly technicalRequirementsService: TechnicalRequirementsService,
    private readonly confluenceService: ConfluenceService
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UsePipes(new JsonSchemaValidationPipe())
  create(@Body() createDto: CreateTechnicalRequirementDto) {
    return this.technicalRequirementsService.create(createDto);
  }

  @Get()
  findAll() {
    return this.technicalRequirementsService.findAll();
  }

  @Get('initiative/:initiativeId')
  findByInitiativeId(@Param('initiativeId') initiativeId: string) {
    return this.technicalRequirementsService.findByInitiativeId(initiativeId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.technicalRequirementsService.findOne(id);
  }

  @Patch(':id')
  @UsePipes(new JsonSchemaValidationPipe())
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

    // Cast to any for Confluence compatibility (Confluence uses older interface)
    return this.confluenceService.publishTechnicalRequirements(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      requirement as any
    );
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

  @Get('confluence/pages')
  async getConfluencePages() {
    return this.confluenceService.getChildPages();
  }

  @Get('confluence/pages/:parentPageId')
  async getConfluencePagesForParent(
    @Param('parentPageId') parentPageId: string
  ) {
    return this.confluenceService.getChildPages(parentPageId);
  }

  @Get('confluence/search')
  async searchConfluencePages(@Query('q') query: string) {
    if (!query) {
      throw new Error('Query parameter "q" is required');
    }
    return this.confluenceService.searchPages(query);
  }

  @Get('confluence/content/:pageId')
  async getConfluencePageContent(@Param('pageId') pageId: string) {
    return this.confluenceService.getPageContent(pageId);
  }
}
