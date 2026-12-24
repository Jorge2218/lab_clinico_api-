import { Controller, Get, ParseIntPipe, Query } from '@nestjs/common';
import { AuditService } from './audit.service';

@Controller('audit')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get('logs')
  getAuditLogs(
    @Query('entity') entity?: string,
    @Query('entityId') entityId?: string,
    @Query('userId') userId?: string,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
    @Query('skip', new ParseIntPipe({ optional: true })) skip?: number,
  ) {
    return this.auditService.findAuditLogs({
      entity,
      entityId,
      userId,
      limit: this.boundedLimit(limit),
      skip: this.boundedSkip(skip),
    });
  }

  @Get('auth')
  getAuthEvents(
    @Query('userId') userId?: string,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
    @Query('skip', new ParseIntPipe({ optional: true })) skip?: number,
  ) {
    return this.auditService.findAuthEvents({
      userId,
      limit: this.boundedLimit(limit),
      skip: this.boundedSkip(skip),
    });
  }

  @Get('samples')
  getSampleEvents(
    @Query('sampleId') sampleId?: string,
    @Query('userId') userId?: string,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
    @Query('skip', new ParseIntPipe({ optional: true })) skip?: number,
  ) {
    return this.auditService.findSampleEvents({
      sampleId,
      userId,
      limit: this.boundedLimit(limit),
      skip: this.boundedSkip(skip),
    });
  }

  private boundedLimit(limit?: number): number {
    if (limit === undefined || Number.isNaN(limit)) return 50;
    return Math.min(Math.max(limit, 1), 100);
  }

  private boundedSkip(skip?: number): number {
    if (skip === undefined || Number.isNaN(skip)) return 0;
    return Math.max(skip, 0);
  }
}
