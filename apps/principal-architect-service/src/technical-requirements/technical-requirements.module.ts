import { Module } from '@nestjs/common';
import { TechnicalRequirementsService } from './services/technical-requirements.service';
import { TechnicalRequirementsController } from './controllers/technical-requirements.controller';
import { TechnicalRequirementsStorageService } from './services/technical-requirements-storage.service';

@Module({
  imports: [],
  controllers: [TechnicalRequirementsController],
  providers: [
    TechnicalRequirementsService,
    TechnicalRequirementsStorageService,
  ],
  exports: [TechnicalRequirementsService],
})
export class TechnicalRequirementsModule {}
