import { Module } from '@nestjs/common';
import { EpicVerticalSlicesService } from './services/epic-vertical-slices.service';
import { EpicVerticalSlicesController } from './controllers/epic-vertical-slices.controller';
import { EpicVerticalSlicesStorageService } from './services/epic-vertical-slices-storage.service';

@Module({
  imports: [],
  controllers: [EpicVerticalSlicesController],
  providers: [EpicVerticalSlicesService, EpicVerticalSlicesStorageService],
  exports: [EpicVerticalSlicesService],
})
export class EpicVerticalSlicesModule {}
