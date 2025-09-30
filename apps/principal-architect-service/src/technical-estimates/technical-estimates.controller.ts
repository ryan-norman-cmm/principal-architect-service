import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { TechnicalEstimatesService } from './technical-estimates.service';
import { CreateTechnicalEstimateDto, UpdateTechnicalEstimateDto } from './dto';
import type { TechnicalEstimatesDocument } from '@principal-architect-service/technical-estimates-models';

@Controller('technical-estimates')
export class TechnicalEstimatesController {
  constructor(
    private readonly technicalEstimatesService: TechnicalEstimatesService
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body() createTechnicalEstimateDto: CreateTechnicalEstimateDto
  ): Promise<TechnicalEstimatesDocument> {
    return this.technicalEstimatesService.create(createTechnicalEstimateDto);
  }

  @Get()
  findAll(): Promise<TechnicalEstimatesDocument[]> {
    return this.technicalEstimatesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<TechnicalEstimatesDocument> {
    return this.technicalEstimatesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateTechnicalEstimateDto: UpdateTechnicalEstimateDto
  ): Promise<TechnicalEstimatesDocument> {
    return this.technicalEstimatesService.update(
      id,
      updateTechnicalEstimateDto
    );
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string): Promise<void> {
    return this.technicalEstimatesService.remove(id);
  }
}
