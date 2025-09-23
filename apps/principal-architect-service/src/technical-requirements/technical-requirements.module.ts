import { Module } from '@nestjs/common';
import { TechnicalRequirementsService } from './services/technical-requirements.service';
import { TechnicalRequirementsController } from './controllers/technical-requirements.controller';
import { TechnicalRequirementsStorageService } from './services/technical-requirements-storage.service';
import { ConfluenceService } from '@principal-architect-service/confluence-client';

@Module({
  imports: [],
  controllers: [TechnicalRequirementsController],
  providers: [
    TechnicalRequirementsService,
    TechnicalRequirementsStorageService,
    ConfluenceService,
  ],
  exports: [TechnicalRequirementsService],
})
export class TechnicalRequirementsModule {}
