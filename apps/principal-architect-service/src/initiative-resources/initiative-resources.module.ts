import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InitiativeResource } from './entities/initiative-resource.entity';
import { InitiativeResourcesController } from './controllers/initiative-resources.controller';
import { InitiativeResourcesService } from './services/initiative-resources.service';

@Module({
  imports: [TypeOrmModule.forFeature([InitiativeResource])],
  controllers: [InitiativeResourcesController],
  providers: [InitiativeResourcesService],
  exports: [InitiativeResourcesService],
})
export class InitiativeResourcesModule {}
