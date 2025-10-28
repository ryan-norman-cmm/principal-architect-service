import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ADRsService } from '../services/adrs.service';
import { CreateADRDto } from '../dto/create-adr.dto';
import { UpdateADRDto } from '../dto/update-adr.dto';
import { QueryADRsDto } from '../dto/query-adrs.dto';
import { ArchitectureDecisionRecord } from '../entities/adr.entity';

@Controller('architecture-decision-records')
export class ADRsController {
  constructor(private readonly service: ADRsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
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
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateADRDto
  ): Promise<ArchitectureDecisionRecord> {
    return this.service.update(id, dto);
  }
}
