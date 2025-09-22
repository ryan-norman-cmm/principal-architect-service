import { Module } from '@nestjs/common';
import { BusinessRuleDocumentsService } from './services/business-rule-documents.service';
import { BusinessRuleDocumentsController } from './controllers/business-rule-documents.controller';
import { BusinessRuleDocumentsStorageService } from './services/business-rule-documents-storage.service';

@Module({
  imports: [],
  controllers: [BusinessRuleDocumentsController],
  providers: [
    BusinessRuleDocumentsService,
    BusinessRuleDocumentsStorageService,
  ],
  exports: [BusinessRuleDocumentsService],
})
export class BusinessRuleDocumentsModule {}
