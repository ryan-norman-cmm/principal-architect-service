import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  UsePipes,
} from '@nestjs/common';
import { TechnologySelectionsService } from '../services/technology-selections.service';
import { CreateTechnologySelectionDto } from '../dto/create-technology-selection.dto';
import { UpdateTechnologySelectionDto } from '../dto/update-technology-selection.dto';
import { DeprecateTechnologySelectionDto } from '../dto/deprecate-technology-selection.dto';
import { TechnologySelection } from '../entities/technology-selection.entity';
import { TechnologyCategory } from '../enums/technology-category.enum';
import { JsonSchemaValidationPipe } from '../../common/pipes/json-schema-validation.pipe';

@Controller('technology-selections')
export class TechnologySelectionsController {
  constructor(private readonly service: TechnologySelectionsService) {}

  @Post()
  @UsePipes(new JsonSchemaValidationPipe())
  async create(
    @Body() dto: CreateTechnologySelectionDto
  ): Promise<TechnologySelection> {
    return this.service.create(dto);
  }

  @Get()
  async findAll(): Promise<TechnologySelection[]> {
    return this.service.findAll();
  }

  @Get('search')
  async search(
    @Query('keyword') keyword: string,
    @Query('withRelevance') withRelevance?: string
  ): Promise<
    | TechnologySelection[]
    | Array<{
        selection: TechnologySelection;
        relevanceScore: number;
        snippet?: { field: string; text: string };
      }>
  > {
    if (withRelevance === 'true') {
      return this.service.searchWithRelevance(keyword);
    }
    return this.service.search(keyword);
  }

  @Get('category/:category')
  async findByCategory(
    @Param('category') category: TechnologyCategory
  ): Promise<TechnologySelection[]> {
    return this.service.findByCategory(category);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<TechnologySelection> {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @UsePipes(new JsonSchemaValidationPipe())
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateTechnologySelectionDto
  ): Promise<TechnologySelection> {
    return this.service.update(id, dto);
  }

  @Post(':id/deprecate')
  async deprecate(
    @Param('id') id: string,
    @Body() dto: DeprecateTechnologySelectionDto
  ): Promise<TechnologySelection> {
    return this.service.deprecate(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string): Promise<void> {
    return this.service.remove(id);
  }
}
