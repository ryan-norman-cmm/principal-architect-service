import { Module } from '@nestjs/common';
import { ProductRequirementsService } from './product-requirements.service';
import { ProductRequirementsController } from './product-requirements.controller';
import { ProductRequirementsFileStorage } from './storage/product-requirements-file.storage';

@Module({
  controllers: [ProductRequirementsController],
  providers: [ProductRequirementsService, ProductRequirementsFileStorage],
  exports: [ProductRequirementsService],
})
export class ProductRequirementsModule {}
