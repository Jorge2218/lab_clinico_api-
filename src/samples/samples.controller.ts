import { Body, Controller, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import type { AuthenticatedUser } from '../auth/interfaces/jwt-payload.interface';
import { RoleCode } from '../common/enums';
import { CreateSampleDto } from './dto/create-sample.dto';
import { UpdateSampleStatusDto } from './dto/update-sample-status.dto';
import { SamplesService } from './samples.service';

@Controller('samples')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SamplesController {
  constructor(private readonly samples: SamplesService) {}

  @Post()
  @Roles(RoleCode.LABORATORIO)
  create(@Body() dto: CreateSampleDto, @Req() req: { user: AuthenticatedUser }) {
    return this.samples.create(dto, req.user);
  }

  @Patch(':id/status')
  @Roles(RoleCode.LABORATORIO, RoleCode.REVISION)
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSampleStatusDto,
    @Req() req: { user: AuthenticatedUser },
  ) {
    return this.samples.updateStatus(id, dto, req.user);
  }
}
