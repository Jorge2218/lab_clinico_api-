import {
  Body,
  Controller,
  Delete,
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
import { CATALOG_READ_ROLES } from './catalog.helpers';
import { CreateExamDto, UpdateExamDto } from './dto/exam.dto';
import { ExamsService } from './exams.service';

// Lectura: admin, recepcion, laboratorio y revision. Escritura: solo admin.
@Controller('catalog/exams')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(...CATALOG_READ_ROLES)
export class ExamsController {
  constructor(private readonly service: ExamsService) {}

  @Post()
  @Roles(RoleCode.ADMIN)
  create(@Body() dto: CreateExamDto, @Req() req: { user: AuthenticatedUser }) {
    return this.service.create(dto, req.user);
  }

  @Get()
  findAll(
    @Query('categoryId', new ParseUUIDPipe({ optional: true }))
    categoryId?: string,
    @Query('sampleTypeId', new ParseUUIDPipe({ optional: true }))
    sampleTypeId?: string,
  ) {
    return this.service.findAll(categoryId, sampleTypeId);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @Roles(RoleCode.ADMIN)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateExamDto,
    @Req() req: { user: AuthenticatedUser },
  ) {
    return this.service.update(id, dto, req.user);
  }

  @Delete(':id')
  @Roles(RoleCode.ADMIN)
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: { user: AuthenticatedUser },
  ) {
    return this.service.remove(id, req.user);
  }
}
