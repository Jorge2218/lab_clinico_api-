import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditModule } from '../audit/audit.module';
import { AuthModule } from '../auth/auth.module';
import { Report } from './report.entity';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';
import { ReportDeliveryLog, ReportDeliveryLogSchema } from './schemas/report-delivery-log.schema';

@Module({
  imports: [
    TypeOrmModule.forFeature([Report]),
    MongooseModule.forFeature([
      { name: ReportDeliveryLog.name, schema: ReportDeliveryLogSchema },
    ]),
    AuditModule,
    AuthModule,
  ],
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
