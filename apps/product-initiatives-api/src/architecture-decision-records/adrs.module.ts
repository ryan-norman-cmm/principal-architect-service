import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArchitectureDecisionRecord } from './entities/adr.entity';
import { ADRsController } from './controllers/adrs.controller';
import { ADRsService } from './services/adrs.service';
import { ADRConfluencePublisherService } from './services/adr-confluence-publisher.service';
import { InitiativeResourcesModule } from '../initiative-resources/initiative-resources.module';
import {
  ConfluenceService,
  UserResolutionService,
  ConfluenceClientWrapper,
  ConfluenceConfigService,
} from '@product-initiatives-api/confluence-client';

@Module({
  imports: [
    TypeOrmModule.forFeature([ArchitectureDecisionRecord]),
    InitiativeResourcesModule,
  ],
  controllers: [ADRsController],
  providers: [
    ADRsService,
    ADRConfluencePublisherService,
    ConfluenceService,
    {
      provide: ConfluenceClientWrapper,
      useFactory: () => {
        const config = new ConfluenceConfigService();
        return new ConfluenceClientWrapper(config.getConfig());
      },
    },
    {
      provide: UserResolutionService,
      useFactory: (client: ConfluenceClientWrapper) => {
        return new UserResolutionService(client);
      },
      inject: [ConfluenceClientWrapper],
    },
  ],
  exports: [ADRsService],
})
export class ADRsModule {}
