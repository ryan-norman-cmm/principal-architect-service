import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TechnicalRequirementsModule } from '../technical-requirements/technical-requirements.module';
import { BusinessRuleDocumentsModule } from '../business-rule-documents/business-rule-documents.module';
import { ProductRequirementsModule } from '../product-requirements/product-requirements.module';
import { TechnicalEstimatesModule } from '../technical-estimates/technical-estimates.module';
import { InitiativeReleasesModule } from '../initiative-releases/initiative-releases.module';
import { InitiativeResourcesModule } from '../initiative-resources/initiative-resources.module';
import { TechnologySelectionsModule } from '../technology-selections/technology-selections.module';
import { ADRsModule } from '../architecture-decision-records/adrs.module';
import { HealthModule } from '../health/health.module';
import { AllExceptionsFilter } from '../common/filters/all-exceptions.filter';
import { ValidationPipe } from '../common/pipes/validation.pipe';
import { getDatabaseConfig } from '../config/database.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env'],
    }),
    TypeOrmModule.forRoot(getDatabaseConfig()),
    TechnicalRequirementsModule,
    BusinessRuleDocumentsModule,
    ProductRequirementsModule,
    TechnicalEstimatesModule,
    InitiativeReleasesModule,
    InitiativeResourcesModule,
    TechnologySelectionsModule,
    ADRsModule,
    HealthModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
    {
      provide: APP_PIPE,
      useClass: ValidationPipe,
    },
  ],
})
export class AppModule {}
