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
  BadRequestException,
} from '@nestjs/common';
import { ADRsService } from '../services/adrs.service';
import { CreateADRDto } from '../dto/create-adr.dto';
import { UpdateADRDto } from '../dto/update-adr.dto';
import { UpdateADROptionDto } from '../dto/update-adr-option.dto';
import { QueryADRsDto } from '../dto/query-adrs.dto';
import { ArchitectureDecisionRecord } from '../entities/adr.entity';
import { JsonSchemaValidationPipe } from '../../common/pipes/json-schema-validation.pipe';

@Controller('architecture-decision-records')
export class ADRsController {
  constructor(private readonly service: ADRsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UsePipes(new JsonSchemaValidationPipe())
  async create(@Body() dto: CreateADRDto): Promise<ArchitectureDecisionRecord> {
    return this.service.create(dto);
  }

  @Get()
  async findAll(
    @Query() query: QueryADRsDto
  ): Promise<ArchitectureDecisionRecord[]> {
    return this.service.findAll(query);
  }

  @Get('search')
  async search(
    @Query('keyword') keyword: string,
    @Query('withRelevance') withRelevance?: string,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string
  ): Promise<
    | ArchitectureDecisionRecord[]
    | Array<{
        adr: ArchitectureDecisionRecord;
        relevanceScore: number;
        snippet?: string;
      }>
  > {
    if (withRelevance === 'true') {
      return this.service.searchWithRelevance(keyword, dateFrom, dateTo);
    }
    return this.service.search(keyword, dateFrom, dateTo);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<ArchitectureDecisionRecord> {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @UsePipes(new JsonSchemaValidationPipe())
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateADRDto
  ): Promise<ArchitectureDecisionRecord> {
    return this.service.update(id, dto);
  }

  /**
   * Update a single option within an ADR
   *
   * PATCH /architecture-decision-records/:id/options/:optionIndex
   *
   * Supports partial updates - provide only the fields you want to change.
   * Uses 0-based indexing (first option = 0, second option = 1, etc.)
   *
   * @param id - UUID of the ADR
   * @param optionIndex - 0-based index of the option to update
   * @param dto - Partial option data to update
   * @returns Updated ADR with modified option
   */
  @Patch(':id/options/:optionIndex')
  @UsePipes(new JsonSchemaValidationPipe())
  async updateOption(
    @Param('id') id: string,
    @Param('optionIndex') optionIndex: string,
    @Body() dto: UpdateADROptionDto
  ): Promise<ArchitectureDecisionRecord> {
    // Parse and validate option index parameter
    const index = parseInt(optionIndex, 10);
    if (isNaN(index) || index < 0) {
      throw new BadRequestException(
        'optionIndex must be a non-negative integer'
      );
    }
    return this.service.updateOption(id, index, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string): Promise<void> {
    return this.service.remove(id);
  }

  @Post(':id/publish-to-confluence')
  @HttpCode(HttpStatus.OK)
  async publishToConfluence(@Param('id') id: string) {
    return this.service.publishToConfluence(id);
  }
}
