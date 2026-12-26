import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export type AuditLogDocument = HydratedDocument<AuditLog>;

@Schema({ collection: 'audit_logs', versionKey: false })
export class AuditLog {
  @Prop({ type: String })
  userId?: string;

  @Prop({ type: String })
  role?: string;

  @Prop({ required: true, trim: true })
  action!: string;

  @Prop({ required: true, trim: true, index: true })
  entity!: string;

  @Prop({ type: String, index: true })
  entityId?: string;

  @Prop({ type: MongooseSchema.Types.Mixed })
  details?: Record<string, unknown>;

  @Prop({ type: Date, default: Date.now, required: true, index: true })
  timestamp!: Date;
}

export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);
AuditLogSchema.index({ userId: 1, timestamp: -1 });
AuditLogSchema.index({ entity: 1, entityId: 1, timestamp: -1 });
