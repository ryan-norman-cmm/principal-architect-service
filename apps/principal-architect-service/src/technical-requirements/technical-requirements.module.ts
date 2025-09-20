import { Module } from '@nestjs/common';
import { TechnicalRequirementsService } from './services/technical-requirements.service';
import { TechnicalRequirementsController } from './controllers/technical-requirements.controller';

@Module({
  imports: [],
  controllers: [TechnicalRequirementsController],
  providers: [TechnicalRequirementsService],
  exports: [TechnicalRequirementsService],
})
export class TechnicalRequirementsModule {}
