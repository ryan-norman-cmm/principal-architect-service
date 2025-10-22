import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InitiativeResource } from './entities/initiative-resource.entity';
import { InitiativeResourcesController } from './controllers/initiative-resources.controller';
import { InitiativeResourcesService } from './services/initiative-resources.service';
import { ProductRequirement } from '../product-requirements/entities/product-requirement.entity';
import { TechnicalRequirement } from '../technical-requirements/entities/technical-requirement.entity';
import { BusinessRuleDocument } from '../business-rule-documents/entities/business-rule-document.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      InitiativeResource,
      ProductRequirement,
      TechnicalRequirement,
      BusinessRuleDocument,
    ]),
  ],
  controllers: [InitiativeResourcesController],
  providers: [InitiativeResourcesService],
  exports: [InitiativeResourcesService],
})
export class InitiativeResourcesModule {}
