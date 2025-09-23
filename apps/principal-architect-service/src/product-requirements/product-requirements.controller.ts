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
import { ProductRequirementsService } from './product-requirements.service';
import {
  CreateProductRequirementsDto,
  UpdateProductRequirementsDto,
} from './dto';
import { ProductRequirement } from './interfaces/product-requirement.interface';

@Controller('product-requirements')
export class ProductRequirementsController {
  constructor(
    private readonly productRequirementsService: ProductRequirementsService
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body() createProductRequirementsDto: CreateProductRequirementsDto
  ): Promise<ProductRequirement> {
    return this.productRequirementsService.create(createProductRequirementsDto);
  }

  @Get()
  findAll(): Promise<ProductRequirement[]> {
    return this.productRequirementsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<ProductRequirement> {
    return this.productRequirementsService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateProductRequirementsDto: UpdateProductRequirementsDto
  ): Promise<ProductRequirement> {
    return this.productRequirementsService.update(
      id,
      updateProductRequirementsDto
    );
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string): Promise<void> {
    return this.productRequirementsService.remove(id);
  }
}
