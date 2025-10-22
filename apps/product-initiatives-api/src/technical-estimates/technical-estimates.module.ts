import { Module } from '@nestjs/common';
import { TechnicalEstimatesService } from './technical-estimates.service';
import { TechnicalEstimatesController } from './technical-estimates.controller';
import { TechnicalEstimatesFileStorage } from './storage/technical-estimates-file.storage';

@Module({
  controllers: [TechnicalEstimatesController],
  providers: [TechnicalEstimatesService, TechnicalEstimatesFileStorage],
  exports: [TechnicalEstimatesService],
})
export class TechnicalEstimatesModule {}
