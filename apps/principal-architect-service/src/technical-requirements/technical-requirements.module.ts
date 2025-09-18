import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  TechnicalRequirement,
  TechnicalRequirementSchema,
} from './schemas/technical-requirement.schema';
import { TechnicalRequirementsService } from './services/technical-requirements.service';
import { TechnicalRequirementsController } from './controllers/technical-requirements.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: TechnicalRequirement.name, schema: TechnicalRequirementSchema },
    ]),
  ],
  controllers: [TechnicalRequirementsController],
  providers: [TechnicalRequirementsService],
  exports: [TechnicalRequirementsService],
})
export class TechnicalRequirementsModule {}
