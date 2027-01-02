import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export enum ReportEventType {
  GENERATED = 'GENERATED',
  VIEWED = 'VIEWED',
  DELIVERED = 'DELIVERED',
}

export type ReportDeliveryLogDocument = HydratedDocument<ReportDeliveryLog>;

// Solo UUIDs de PostgreSQL: sin nombres ni cédulas
@Schema({ collection: 'report_delivery_logs', versionKey: false })
export class ReportDeliveryLog {
  @Prop({ required: true, index: true })
  reportId!: string;

  @Prop({ required: true, index: true })
  orderId!: string;

  @Prop({ type: String, required: true, enum: Object.values(ReportEventType) })
  eventType!: ReportEventType;

  @Prop({ required: true })
  userId!: string;

  @Prop({ required: true })
  role!: string;

  @Prop({ type: String })
  channel?: string;

  @Prop({ type: String })
  notes?: string;

  @Prop({ type: Date, default: Date.now })
  timestamp!: Date;
}

export const ReportDeliveryLogSchema = SchemaFactory.createForClass(ReportDeliveryLog);
