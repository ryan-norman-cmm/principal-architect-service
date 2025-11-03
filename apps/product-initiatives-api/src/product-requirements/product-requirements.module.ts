import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductRequirementsService } from './product-requirements.service';
import { ProductRequirementsController } from './product-requirements.controller';
import { ProductRequirementsFileStorage } from './storage/product-requirements-file.storage';
import { ProductRequirement } from './entities/product-requirement.entity';
import { InitiativeResourcesModule } from '../initiative-resources/initiative-resources.module';
import { ProductRequirementsConfluencePublisherService } from './services/product-requirements-confluence-publisher.service';
import { ConfluenceService } from '@product-initiatives-api/confluence-client';

@Module({
  imports: [
    TypeOrmModule.forFeature([ProductRequirement]),
    InitiativeResourcesModule,
  ],
  controllers: [ProductRequirementsController],
  providers: [
    ProductRequirementsService,
    ProductRequirementsFileStorage,
    ProductRequirementsConfluencePublisherService,
    ConfluenceService,
  ],
  exports: [ProductRequirementsService],
})
export class ProductRequirementsModule {}
