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
import { ProductRequirement } from './entities/product-requirement.entity';
import {
  CreateProductRequirementsDto,
  UpdateProductRequirementsDto,
} from './dto';
import type { ProductRequirementsDocument } from '@product-initiatives-api/product-requirements-models';

@Controller('product-requirements')
export class ProductRequirementsController {
  constructor(
    private readonly productRequirementsService: ProductRequirementsService
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body() createProductRequirementsDto: CreateProductRequirementsDto
  ): Promise<ProductRequirementsDocument> {
    return this.productRequirementsService.create(
      createProductRequirementsDto as CreateProductRequirementsDto & {
        initiativeId: string;
      }
    );
  }

  @Get()
  findAll(): Promise<ProductRequirementsDocument[]> {
    return this.productRequirementsService.findAll();
  }

  @Get('initiative/:initiativeId')
  findByInitiative(
    @Param('initiativeId') initiativeId: string
  ): Promise<ProductRequirement[]> {
    return this.productRequirementsService.findByInitiativeId(initiativeId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<ProductRequirementsDocument> {
    return this.productRequirementsService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateProductRequirementsDto: UpdateProductRequirementsDto
  ): Promise<ProductRequirementsDocument> {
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

  @Patch(':id/entity')
  async updateEntity(
    @Param('id') id: string,
    @Body()
    updateData: { confluencePageUrl?: string; confluenceSpaceKey?: string }
  ): Promise<ProductRequirement> {
    return this.productRequirementsService.updateEntity(id, updateData);
  }

  @Post(':id/publish-to-confluence')
  @HttpCode(HttpStatus.OK)
  async publishToConfluence(@Param('id') id: string) {
    return this.productRequirementsService.publishToConfluence(id);
  }
}
