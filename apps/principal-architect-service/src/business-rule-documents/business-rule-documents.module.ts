import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BusinessRuleDocumentsService } from './services/business-rule-documents.service';
import { BusinessRuleDocumentsController } from './controllers/business-rule-documents.controller';
import { BusinessRuleDocumentsStorageService } from './services/business-rule-documents-storage.service';
import { BusinessRuleDocument } from './entities/business-rule-document.entity';
import { InitiativeResourcesModule } from '../initiative-resources/initiative-resources.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([BusinessRuleDocument]),
    InitiativeResourcesModule,
  ],
  controllers: [BusinessRuleDocumentsController],
  providers: [
    BusinessRuleDocumentsService,
    BusinessRuleDocumentsStorageService,
  ],
  exports: [BusinessRuleDocumentsService],
})
export class BusinessRuleDocumentsModule {}
