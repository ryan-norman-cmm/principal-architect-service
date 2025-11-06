import { Module } from '@nestjs/common';
import { TechnicalEstimatesService } from './technical-estimates.service';
import { TechnicalEstimatesController } from './technical-estimates.controller';
import { TechnicalEstimatesFileStorage } from './storage/technical-estimates-file.storage';
import { EstimatesRoundingService } from './services/estimates-rounding.service';
import { EstimatesSummaryToADFMapper } from './mappers/estimates-summary-to-adf.mapper';
import { ConfluenceService } from '@product-initiatives-api/confluence-client';

@Module({
  controllers: [TechnicalEstimatesController],
  providers: [
    TechnicalEstimatesService,
    TechnicalEstimatesFileStorage,
    EstimatesRoundingService,
    EstimatesSummaryToADFMapper,
    ConfluenceService,
  ],
  exports: [TechnicalEstimatesService],
})
export class TechnicalEstimatesModule {}
