import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  UsePipes,
} from '@nestjs/common';
import { InitiativeResourcesService } from '../services/initiative-resources.service';
import {
  CreateInitiativeResourceDto,
  UpdateInitiativeResourceDto,
} from '../dto/create-initiative-resource.dto';
import { InitiativeResource } from '../entities/initiative-resource.entity';
import { JsonSchemaValidationPipe } from '../../common/pipes/json-schema-validation.pipe';

@Controller('initiative-resources')
export class InitiativeResourcesController {
  constructor(private readonly service: InitiativeResourcesService) {}

  @Post()
  @UsePipes(new JsonSchemaValidationPipe())
  async create(
    @Body() dto: CreateInitiativeResourceDto
  ): Promise<InitiativeResource> {
    return this.service.create(dto);
  }

  @Get()
  async findAll(): Promise<InitiativeResource[]> {
    return this.service.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<InitiativeResource> {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @UsePipes(new JsonSchemaValidationPipe())
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateInitiativeResourceDto
  ): Promise<InitiativeResource> {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string): Promise<void> {
    return this.service.remove(id);
  }
}
