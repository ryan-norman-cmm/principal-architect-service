import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArchitectureDecisionRecord } from './entities/adr.entity';
import { ADRsController } from './controllers/adrs.controller';
import { ADRsService } from './services/adrs.service';
import { InitiativeResourcesModule } from '../initiative-resources/initiative-resources.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ArchitectureDecisionRecord]),
    InitiativeResourcesModule,
  ],
  controllers: [ADRsController],
  providers: [ADRsService],
  exports: [ADRsService],
})
export class ADRsModule {}
