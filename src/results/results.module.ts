import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditModule } from '../audit/audit.module';
import { AuthModule } from '../auth/auth.module';
import { Result } from './entities/result.entity';
import { ResultSampleReference } from './entities/sample-reference.entity';
import { ResultsController } from './results.controller';
import { ResultsService } from './results.service';
import {
  ResultReviewHistory,
  ResultReviewHistorySchema,
} from './schemas/result-review-history.schema';

@Module({
  imports: [
    TypeOrmModule.forFeature([Result, ResultSampleReference]),
    MongooseModule.forFeature([
      { name: ResultReviewHistory.name, schema: ResultReviewHistorySchema },
    ]),
    AuditModule,
    AuthModule,
  ],
  controllers: [ResultsController],
  providers: [ResultsService],
  // Reports (turno 10) va a necesitar consultar los resultados
  exports: [ResultsService],
})
export class ResultsModule {}
