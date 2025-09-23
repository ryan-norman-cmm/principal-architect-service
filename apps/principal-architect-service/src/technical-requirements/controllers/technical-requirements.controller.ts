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

@Controller('technical-requirements')
export class TechnicalRequirementsController {
  constructor(
    private readonly technicalRequirementsService: TechnicalRequirementsService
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
}
