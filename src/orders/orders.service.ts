import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'node:crypto';
import { DataSource, In, Repository } from 'typeorm';
import { AuditService } from '../audit/audit.service';
import type { AuthenticatedUser } from '../auth/interfaces/jwt-payload.interface';
import { Patient } from '../patients/patient.entity';
import { User } from '../users/user.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderExamReference } from './entities/exam-reference.entity';
import { OrderItem, OrderItemStatus } from './entities/order-item.entity';
import { LabOrder, OrderPriority, OrderStatus } from './entities/order.entity';

@Injectable()
export class OrdersService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(LabOrder) private readonly orders: Repository<LabOrder>,
    private readonly audit: AuditService,
  ) {}

  async create(dto: CreateOrderDto, user: AuthenticatedUser) {
    return this.dataSource.transaction(async (manager) => {
      const patient = await manager.getRepository(Patient).findOneBy({ id: dto.patientId });
      if (!patient || !patient.isActive) {
        throw new NotFoundException('Paciente activo no encontrado');
      }

      const creator = await manager.getRepository(User).findOneBy({ id: user.userId });
      if (!creator || !creator.isActive) {
        throw new NotFoundException('Usuario creador activo no encontrado');
      }

      const exams = await manager.getRepository(OrderExamReference).findBy({
        id: In(dto.examIds),
        isActive: true,
      });
      if (exams.length !== dto.examIds.length) {
        throw new BadRequestException('Uno o más exámenes no existen o están inactivos');
      }

      const orderRepo = manager.getRepository(LabOrder);
      const order = await orderRepo.save(orderRepo.create({
        orderNumber: `ORD-${randomUUID().toUpperCase()}`,
        patientId: patient.id,
        createdByUserId: creator.id,
        priority: dto.priority ?? OrderPriority.NORMAL,
        clinicalNotes: dto.clinicalNotes ?? null,
        orderStatus: OrderStatus.PENDIENTE,
      }));

      const itemRepo = manager.getRepository(OrderItem);
      order.items = await itemRepo.save(exams.map((exam) => itemRepo.create({
        orderId: order.id,
        examId: exam.id,
        unitPrice: exam.price,
        itemStatus: OrderItemStatus.PENDIENTE,
      })));

      await this.audit.logAudit({
        userId: user.userId,
        role: user.role,
        action: 'CREATE',
        entity: 'order',
        entityId: order.id,
        details: { orderNumber: order.orderNumber, patientId: patient.id, examIds: dto.examIds },
      });
      return order;
    });
  }

  findByPatient(patientId: string) {
    return this.orders.find({
      where: { patientId },
      relations: { items: true, samples: { status: true, sampleType: true } },
      order: { createdAt: 'DESC' },
    });
  }

  async findByNumber(orderNumber: string) {
    const order = await this.orders.findOne({
      where: { orderNumber },
      relations: { items: true, samples: { status: true, sampleType: true } },
    });
    if (!order) throw new NotFoundException('Orden no encontrada');
    return order;
  }
}
