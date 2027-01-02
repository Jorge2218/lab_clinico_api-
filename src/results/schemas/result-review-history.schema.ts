import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ResultReviewHistoryDocument = HydratedDocument<ResultReviewHistory>;

export enum ResultEventType {
  LOADED = 'LOADED',
  CORRECTED = 'CORRECTED',
  APPROVED = 'APPROVED',
  RETURNED = 'RETURNED',
}

// Solo guarda UUIDs de PostgreSQL, sin nombres ni cédulas de pacientes
@Schema({ collection: 'result_review_history', versionKey: false })
export class ResultReviewHistory {
  @Prop({ required: true, type: String })
  resultId!: string;

  @Prop({ required: true, type: String, index: true })
  sampleId!: string;

  @Prop({ required: true, type: String, index: true })
  orderId!: string;

  @Prop({ required: true, type: String, enum: ResultEventType })
  eventType!: ResultEventType;

  @Prop({ required: true, type: String, index: true })
  userId!: string;

  @Prop({ required: true, type: String })
  role!: string;

  @Prop({ type: String })
  previousValue?: string;

  @Prop({ type: String })
  newValue?: string;

  @Prop({ type: String })
  comment?: string;

  @Prop({ type: Date, default: Date.now, required: true })
  timestamp!: Date;
}

export const ResultReviewHistorySchema =
  SchemaFactory.createForClass(ResultReviewHistory);
ResultReviewHistorySchema.index({ resultId: 1, timestamp: 1 });
