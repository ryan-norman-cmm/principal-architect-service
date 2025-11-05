import { Module } from '@nestjs/common';
import { InitiativeReleasesService } from './services/initiative-releases.service';
import { InitiativeReleasesStorageService } from './services/initiative-releases-storage.service';
import { InitiativeReleasesConfluencePublisherService } from './services/initiative-releases-confluence-publisher.service';
import { InitiativeReleasesController } from './controllers/initiative-releases.controller';
import { ConfluenceService } from '@product-initiatives-api/confluence-client';

@Module({
  controllers: [InitiativeReleasesController],
  providers: [
    InitiativeReleasesService,
    InitiativeReleasesStorageService,
    InitiativeReleasesConfluencePublisherService,
    ConfluenceService,
  ],
  exports: [InitiativeReleasesService],
})
export class InitiativeReleasesModule {}
