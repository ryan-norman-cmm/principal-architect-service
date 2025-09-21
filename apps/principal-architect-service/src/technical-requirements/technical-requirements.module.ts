import { Module } from '@nestjs/common';
import { TechnicalRequirementsService } from './services/technical-requirements.service';
import { TechnicalRequirementsController } from './controllers/technical-requirements.controller';
import { FileStorageService } from './services/file-storage.service';

@Module({
  imports: [],
  controllers: [TechnicalRequirementsController],
  providers: [TechnicalRequirementsService, FileStorageService],
  exports: [TechnicalRequirementsService],
})
export class TechnicalRequirementsModule {}
