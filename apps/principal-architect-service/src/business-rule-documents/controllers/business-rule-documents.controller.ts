import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { BusinessRuleDocumentsService } from '../services/business-rule-documents.service';
import { CreateBusinessRuleDocumentDto } from '../dto/create-business-rule-document.dto';

@Controller('business-rule-documents')
export class BusinessRuleDocumentsController {
  constructor(private readonly service: BusinessRuleDocumentsService) {}

  @Post()
  async create(@Body() createDto: CreateBusinessRuleDocumentDto) {
    try {
      const document = await this.service.create(createDto);
      return document;
    } catch (error) {
      throw new BadRequestException(
        error instanceof Error
          ? error.message
          : 'Failed to create business rule document'
      );
    }
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const document = await this.service.findOne(id);
    if (!document) {
      throw new NotFoundException('Business rule document not found');
    }
    return document;
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateDto: Partial<CreateBusinessRuleDocumentDto>
  ) {
    try {
      const document = await this.service.update(id, updateDto);
      if (!document) {
        throw new NotFoundException('Business rule document not found');
      }
      return document;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        error instanceof Error
          ? error.message
          : 'Failed to update business rule document'
      );
    }
  }
}
