import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export type SampleTrackingEventDocument = HydratedDocument<SampleTrackingEvent>;

@Schema({ collection: 'sample_tracking_events', versionKey: false })
export class SampleTrackingEvent {
  @Prop({ required: true, type: String, index: true })
  sampleId!: string;

  @Prop({ type: String, index: true })
  orderId?: string;

  @Prop({ type: String })
  fromStatus?: string;

  @Prop({ required: true, type: String })
  toStatus!: string;

  @Prop({ type: String, index: true })
  userId?: string;

  @Prop({ type: String })
  role?: string;

  @Prop({ type: String })
  note?: string;

  @Prop({ type: MongooseSchema.Types.Mixed })
  details?: Record<string, unknown>;

  @Prop({ type: Date, default: Date.now, required: true, index: true })
  timestamp!: Date;
}

export const SampleTrackingEventSchema =
  SchemaFactory.createForClass(SampleTrackingEvent);
SampleTrackingEventSchema.index({ sampleId: 1, timestamp: -1 });
