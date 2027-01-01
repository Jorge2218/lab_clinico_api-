import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Req, UseGuards } from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import type { AuthenticatedUser } from '../auth/interfaces/jwt-payload.interface';
import { RoleCode } from '../common/enums';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrdersService } from './orders.service';

@Controller('orders')
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  @Roles(RoleCode.RECEPCION)
  create(@Body() dto: CreateOrderDto, @Req() req: { user: AuthenticatedUser }) {
    return this.orders.create(dto, req.user);
  }

  @Get('patient/:patientId')
  @Roles(RoleCode.RECEPCION, RoleCode.LABORATORIO, RoleCode.REVISION)
  findByPatient(@Param('patientId', ParseUUIDPipe) patientId: string) {
    return this.orders.findByPatient(patientId);
  }

  @Get('number/:orderNumber')
  @Roles(RoleCode.RECEPCION, RoleCode.LABORATORIO, RoleCode.REVISION)
  findByNumber(@Param('orderNumber') orderNumber: string) {
    return this.orders.findByNumber(orderNumber);
  }
}
