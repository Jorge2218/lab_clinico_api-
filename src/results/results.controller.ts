import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import type { AuthenticatedUser } from '../auth/interfaces/jwt-payload.interface';
import { RoleCode } from '../common/enums';
import {
  CorrectResultDto,
  CreateResultDto,
  ReviewResultDto,
} from './dto/result.dto';
import { ResultsService } from './results.service';

// Lectura: laboratorio y revision. Admin y recepcion no acceden (CP-01).
@Controller('results')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RoleCode.LABORATORIO, RoleCode.REVISION)
export class ResultsController {
  constructor(private readonly service: ResultsService) {}

  @Post()
  @Roles(RoleCode.LABORATORIO)
  create(
    @Body() dto: CreateResultDto,
    @Req() req: { user: AuthenticatedUser },
  ) {
    return this.service.create(dto, req.user);
  }

  @Get()
  findAll(
    @Query('sampleId', new ParseUUIDPipe({ optional: true })) sampleId?: string,
    @Query('orderId', new ParseUUIDPipe({ optional: true })) orderId?: string,
  ) {
    return this.service.findAll({ sampleId, orderId });
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.findOne(id);
  }

  // El auditor solo consulta el historial
  @Get(':id/history')
  @Roles(RoleCode.LABORATORIO, RoleCode.REVISION, RoleCode.AUDITOR)
  findHistory(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.findHistory(id);
  }

  @Patch(':id')
  @Roles(RoleCode.LABORATORIO)
  correct(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CorrectResultDto,
    @Req() req: { user: AuthenticatedUser },
  ) {
    return this.service.correct(id, dto, req.user);
  }

  @Patch(':id/review')
  @Roles(RoleCode.REVISION)
  review(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReviewResultDto,
    @Req() req: { user: AuthenticatedUser },
  ) {
    return this.service.review(id, dto, req.user);
  }
}
