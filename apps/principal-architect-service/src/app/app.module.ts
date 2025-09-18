import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TechnicalRequirementsModule } from '../technical-requirements/technical-requirements.module';

@Module({
  imports: [
    MongooseModule.forRoot(
      process.env.MONGODB_URI ||
        'mongodb://localhost:27017/principal-architect-service'
    ),
    TechnicalRequirementsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
