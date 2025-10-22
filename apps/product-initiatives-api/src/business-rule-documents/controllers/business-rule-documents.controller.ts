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
import { BusinessRuleDocumentsService } from '../services/business-rule-documents.service';
import { CreateBusinessRuleDocumentDto } from '../dto/create-business-rule-document.dto';

@Controller('business-rule-documents')
export class BusinessRuleDocumentsController {
  constructor(private readonly service: BusinessRuleDocumentsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createDto: CreateBusinessRuleDocumentDto) {
    return this.service.create(createDto);
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get('initiative/:initiativeId')
  findByInitiativeId(@Param('initiativeId') initiativeId: string) {
    return this.service.findByInitiativeId(initiativeId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateDto: Partial<CreateBusinessRuleDocumentDto>
  ) {
    return this.service.update(id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string): Promise<void> {
    return this.service.remove(id);
  }
}
