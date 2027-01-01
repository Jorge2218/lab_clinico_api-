import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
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
  CreateCatalogItemDto,
  UpdateCatalogItemDto,
} from './dto/catalog-item.dto';
import { ExamCategoriesService } from './exam-categories.service';

// Lectura: admin, recepcion, laboratorio y revision. Escritura: solo admin.
@Controller('catalog/exam-categories')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(...CATALOG_READ_ROLES)
export class ExamCategoriesController {
  constructor(private readonly service: ExamCategoriesService) {}

  @Post()
  @Roles(RoleCode.ADMIN)
  create(
    @Body() dto: CreateCatalogItemDto,
    @Req() req: { user: AuthenticatedUser },
  ) {
    return this.service.create(dto, req.user);
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @Roles(RoleCode.ADMIN)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCatalogItemDto,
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
