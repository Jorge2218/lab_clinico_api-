import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  AuditLog,
  AuditLogDocument,
} from './schemas/audit-log.schema';
import {
  AuthAccessEvent,
  AuthAccessEventDocument,
  AuthAccessEventType,
} from './schemas/auth-access-event.schema';
import {
  SampleTrackingEvent,
  SampleTrackingEventDocument,
} from './schemas/sample-tracking-event.schema';

export interface LogAuditInput {
  userId?: string;
  role?: string;
  action: string;
  entity: string;
  entityId?: string;
  details?: Record<string, unknown>;
  timestamp?: Date;
}

export interface LogAuthEventInput {
  eventType: AuthAccessEventType;
  userId?: string;
  role?: string;
  endpoint?: string;
  ip?: string;
  userAgent?: string;
  details?: Record<string, unknown>;
  timestamp?: Date;
}

export interface LogSampleEventInput {
  sampleId: string;
  toStatus: string;
  fromStatus?: string;
  orderId?: string;
  userId?: string;
  role?: string;
  note?: string;
  details?: Record<string, unknown>;
  timestamp?: Date;
}

export interface AuditQuery {
  entity?: string;
  entityId?: string;
  sampleId?: string;
  userId?: string;
  limit?: number;
  skip?: number;
}

@Injectable()
export class AuditService {
  constructor(
    @InjectModel(AuditLog.name)
    private readonly auditLogModel: Model<AuditLogDocument>,
    @InjectModel(AuthAccessEvent.name)
    private readonly authEventModel: Model<AuthAccessEventDocument>,
    @InjectModel(SampleTrackingEvent.name)
    private readonly sampleEventModel: Model<SampleTrackingEventDocument>,
  ) {}

  logAudit(input: LogAuditInput): Promise<AuditLogDocument> {
    return this.auditLogModel.create(input);
  }

  logAuthEvent(input: LogAuthEventInput): Promise<AuthAccessEventDocument> {
    return this.authEventModel.create(input);
  }

  logSampleEvent(
    input: LogSampleEventInput,
  ): Promise<SampleTrackingEventDocument> {
    return this.sampleEventModel.create(input);
  }

  findAuditLogs(query: AuditQuery = {}) {
    const filter: Record<string, string> = {};
    if (query.entity) filter.entity = query.entity;
    if (query.entityId) filter.entityId = query.entityId;
    if (query.userId) filter.userId = query.userId;

    return this.auditLogModel
      .find(filter)
      .sort({ timestamp: -1 })
      .skip(query.skip ?? 0)
      .limit(query.limit ?? 50)
      .lean()
      .exec();
  }

  findAuthEvents(query: AuditQuery = {}) {
    const filter: Record<string, string> = {};
    if (query.userId) filter.userId = query.userId;

    return this.authEventModel
      .find(filter)
      .sort({ timestamp: -1 })
      .skip(query.skip ?? 0)
      .limit(query.limit ?? 50)
      .lean()
      .exec();
  }

  findSampleEvents(query: AuditQuery = {}) {
    const filter: Record<string, string> = {};
    if (query.sampleId) filter.sampleId = query.sampleId;
    if (query.userId) filter.userId = query.userId;

    return this.sampleEventModel
      .find(filter)
      .sort({ timestamp: -1 })
      .skip(query.skip ?? 0)
      .limit(query.limit ?? 50)
      .lean()
      .exec();
  }
}
