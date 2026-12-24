import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuditController } from './audit.controller';
import { AuditService } from './audit.service';
import {
  AuditLog,
  AuditLogSchema,
} from './schemas/audit-log.schema';
import {
  AuthAccessEvent,
  AuthAccessEventSchema,
} from './schemas/auth-access-event.schema';
import {
  SampleTrackingEvent,
  SampleTrackingEventSchema,
} from './schemas/sample-tracking-event.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: AuditLog.name, schema: AuditLogSchema },
      { name: AuthAccessEvent.name, schema: AuthAccessEventSchema },
      { name: SampleTrackingEvent.name, schema: SampleTrackingEventSchema },
    ]),
  ],
  controllers: [AuditController],
  providers: [AuditService],
  exports: [AuditService],
})
export class AuditModule {}
