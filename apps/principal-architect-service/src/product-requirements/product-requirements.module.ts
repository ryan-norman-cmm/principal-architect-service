import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductRequirementsService } from './product-requirements.service';
import { ProductRequirementsController } from './product-requirements.controller';
import { ProductRequirementsFileStorage } from './storage/product-requirements-file.storage';
import { ProductRequirement } from './entities/product-requirement.entity';
import { InitiativeResourcesModule } from '../initiative-resources/initiative-resources.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ProductRequirement]),
    InitiativeResourcesModule,
  ],
  controllers: [ProductRequirementsController],
  providers: [ProductRequirementsService, ProductRequirementsFileStorage],
  exports: [ProductRequirementsService],
})
export class ProductRequirementsModule {}
