import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export type AuthAccessEventDocument = HydratedDocument<AuthAccessEvent>;

export enum AuthAccessEventType {
  LOGIN_SUCCESS = 'LOGIN_SUCCESS',
  LOGIN_FAILED = 'LOGIN_FAILED',
  ACCESS_DENIED = 'ACCESS_DENIED',
}

@Schema({ collection: 'auth_access_events', versionKey: false })
export class AuthAccessEvent {
  @Prop({ type: String, index: true })
  userId?: string;

  @Prop({ type: String })
  role?: string;

  @Prop({ required: true, enum: AuthAccessEventType, index: true })
  eventType!: AuthAccessEventType;

  @Prop({ type: String })
  endpoint?: string;

  @Prop({ type: String })
  ip?: string;

  @Prop({ type: String })
  userAgent?: string;

  @Prop({ type: MongooseSchema.Types.Mixed })
  details?: Record<string, unknown>;

  @Prop({ type: Date, default: Date.now, required: true, index: true })
  timestamp!: Date;
}

export const AuthAccessEventSchema =
  SchemaFactory.createForClass(AuthAccessEvent);
AuthAccessEventSchema.index({ userId: 1, timestamp: -1 });
AuthAccessEventSchema.index({ eventType: 1, timestamp: -1 });
