import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditModule } from '../audit/audit.module';
import { AuthModule } from '../auth/auth.module';
import { SampleType } from '../catalog/entities/sample-type.entity';
import { SampleStatus } from '../common/entities/sample-status.entity';
import { LabOrder } from '../orders/entities/order.entity';
import { LabSample } from './sample.entity';
import { SamplesController } from './samples.controller';
import { SamplesService } from './samples.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([LabSample, LabOrder, SampleType, SampleStatus]),
    AuditModule,
    AuthModule,
  ],
  controllers: [SamplesController],
  providers: [SamplesService],
  exports: [SamplesService],
})
export class SamplesModule {}
