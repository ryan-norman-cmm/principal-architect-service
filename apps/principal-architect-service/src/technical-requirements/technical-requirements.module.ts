import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TechnicalRequirementsService } from './services/technical-requirements.service';
import { TechnicalRequirementsController } from './controllers/technical-requirements.controller';
import { TechnicalRequirementsStorageService } from './services/technical-requirements-storage.service';
import { ConfluenceService } from '@principal-architect-service/confluence-client';
import { TechnicalRequirement } from './entities/technical-requirement.entity';
import { InitiativeResourcesModule } from '../initiative-resources/initiative-resources.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([TechnicalRequirement]),
    InitiativeResourcesModule,
  ],
  controllers: [TechnicalRequirementsController],
  providers: [
    TechnicalRequirementsService,
    TechnicalRequirementsStorageService,
    ConfluenceService,
  ],
  exports: [TechnicalRequirementsService],
})
export class TechnicalRequirementsModule {}
