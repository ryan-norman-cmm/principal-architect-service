import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TechnologySelection } from './entities/technology-selection.entity';
import { TechnologySelectionsController } from './controllers/technology-selections.controller';
import { TechnologySelectionsService } from './services/technology-selections.service';

@Module({
  imports: [TypeOrmModule.forFeature([TechnologySelection])],
  controllers: [TechnologySelectionsController],
  providers: [TechnologySelectionsService],
  exports: [TechnologySelectionsService],
})
export class TechnologySelectionsModule {}
