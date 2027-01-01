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
import {
  CreateExamParameterDto,
  UpdateExamParameterDto,
} from './dto/exam-parameter.dto';
import { ExamParametersService } from './exam-parameters.service';

// Lectura: admin, recepcion, laboratorio y revision. Escritura: solo admin.
@Controller('catalog/exam-parameters')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(...CATALOG_READ_ROLES)
export class ExamParametersController {
  constructor(private readonly service: ExamParametersService) {}

  @Post()
  @Roles(RoleCode.ADMIN)
  create(
    @Body() dto: CreateExamParameterDto,
    @Req() req: { user: AuthenticatedUser },
  ) {
    return this.service.create(dto, req.user);
  }

  @Get()
  findAll(
    @Query('examId', new ParseUUIDPipe({ optional: true })) examId?: string,
  ) {
    return this.service.findAll(examId);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @Roles(RoleCode.ADMIN)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateExamParameterDto,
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
