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
import { EpicVerticalSlicesService } from '../services/epic-vertical-slices.service';
import { CreateEpicVerticalSlicesDto } from '../dto/create-epic-vertical-slices.dto';

@Controller('epic-vertical-slices')
export class EpicVerticalSlicesController {
  constructor(
    private readonly epicVerticalSlicesService: EpicVerticalSlicesService
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createDto: CreateEpicVerticalSlicesDto) {
    return this.epicVerticalSlicesService.create(createDto);
  }

  @Get()
  findAll() {
    return this.epicVerticalSlicesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.epicVerticalSlicesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateDto: Partial<CreateEpicVerticalSlicesDto>
  ) {
    return this.epicVerticalSlicesService.update(id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string): Promise<void> {
    return this.epicVerticalSlicesService.remove(id);
  }
}
