import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import type { AuthenticatedUser } from '../auth/interfaces/jwt-payload.interface';
import { RoleCode } from '../common/enums';
import { CreateReportDto, DeliverReportDto } from './dto/report.dto';
import { ReportsService } from './reports.service';

@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post()
  @Roles(RoleCode.REVISION)
  create(@Body() dto: CreateReportDto, @Req() req: { user: AuthenticatedUser }) {
    return this.reportsService.create(dto, req.user);
  }

  @Get(':id')
  @Roles(RoleCode.RECEPCION)
  view(@Param('id', ParseUUIDPipe) id: string, @Req() req: { user: AuthenticatedUser }) {
    return this.reportsService.view(id, req.user);
  }

  @Patch(':id/entregar')
  @Roles(RoleCode.RECEPCION)
  deliver(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: DeliverReportDto,
    @Req() req: { user: AuthenticatedUser },
  ) {
    return this.reportsService.deliver(id, dto, req.user);
  }
}
