import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditModule } from '../audit/audit.module';
import { AuthModule } from '../auth/auth.module';
import { LabSample } from '../samples/sample.entity';
import { OrderExamReference } from './entities/exam-reference.entity';
import { OrderItem } from './entities/order-item.entity';
import { LabOrder } from './entities/order.entity';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([LabOrder, OrderItem, OrderExamReference, LabSample]),
    AuditModule,
    AuthModule,
  ],
  controllers: [OrdersController],
  providers: [OrdersService],
  exports: [OrdersService],
})
export class OrdersModule {}
