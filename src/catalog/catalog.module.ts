import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditModule } from '../audit/audit.module';
import { AuthModule } from '../auth/auth.module';
import { ExamCategory } from './entities/exam-category.entity';
import { ExamParameter } from './entities/exam-parameter.entity';
import { Exam } from './entities/exam.entity';
import { SampleType } from './entities/sample-type.entity';
import { ExamCategoriesController } from './exam-categories.controller';
import { ExamCategoriesService } from './exam-categories.service';
import { ExamParametersController } from './exam-parameters.controller';
import { ExamParametersService } from './exam-parameters.service';
import { ExamsController } from './exams.controller';
import { ExamsService } from './exams.service';
import { SampleTypesController } from './sample-types.controller';
import { SampleTypesService } from './sample-types.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([SampleType, ExamCategory, Exam, ExamParameter]),
    AuditModule,
    AuthModule,
  ],
  controllers: [
    SampleTypesController,
    ExamCategoriesController,
    ExamsController,
    ExamParametersController,
  ],
  providers: [
    SampleTypesService,
    ExamCategoriesService,
    ExamsService,
    ExamParametersService,
  ],
  // Orders (turno 7) y Results (turno 9) van a necesitar consultar exámenes
  exports: [ExamsService, ExamParametersService, TypeOrmModule],
})
export class CatalogModule {}
