import { Module } from '@nestjs/common';
import { InitiativeReleasesService } from './services/initiative-releases.service';
import { InitiativeReleasesStorageService } from './services/initiative-releases-storage.service';
import { InitiativeReleasesController } from './controllers/initiative-releases.controller';

@Module({
  controllers: [InitiativeReleasesController],
  providers: [InitiativeReleasesService, InitiativeReleasesStorageService],
  exports: [InitiativeReleasesService],
})
export class InitiativeReleasesModule {}
