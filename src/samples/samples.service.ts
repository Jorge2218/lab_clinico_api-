import {
  BadRequestException, ConflictException, Injectable, InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { DataSource, EntityManager } from 'typeorm';
import { AuditService } from '../audit/audit.service';
import type { AuthenticatedUser } from '../auth/interfaces/jwt-payload.interface';
import { SampleType } from '../catalog/entities/sample-type.entity';
import { SampleStatus } from '../common/entities/sample-status.entity';
import { SampleStatusCode, TRANSICIONES_VALIDAS } from '../common/enums';
import { LabOrder } from '../orders/entities/order.entity';
import { CreateSampleDto } from './dto/create-sample.dto';
import { UpdateSampleStatusDto } from './dto/update-sample-status.dto';
import { LabSample } from './sample.entity';

@Injectable()
export class SamplesService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly audit: AuditService,
  ) {}

  create(dto: CreateSampleDto, user: AuthenticatedUser) {
    return this.dataSource.transaction(async (manager) => {
      const order = await manager.getRepository(LabOrder).findOneBy({ id: dto.orderId });
      if (!order) throw new NotFoundException('Orden no encontrada');

      const sampleType = await manager.getRepository(SampleType).findOneBy({
        id: dto.sampleTypeId, isActive: true,
      });
      if (!sampleType) throw new NotFoundException('Tipo de muestra activo no encontrado');

      const status = await this.getStatus(manager, SampleStatusCode.REGISTRADA);
      const samples = manager.getRepository(LabSample);
      const sample = await samples.save(samples.create({
        sampleCode: `MUE-${randomUUID().toUpperCase()}`,
        orderId: order.id,
        sampleTypeId: sampleType.id,
        statusId: status.id,
        receivedByUserId: null,
        rejectionReason: null,
      }));

      await this.audit.logSampleEvent({
        sampleId: sample.id, orderId: order.id, toStatus: status.code,
        userId: user.userId, role: user.role,
      });
      return this.loadSample(manager, sample.id);
    });
  }

  updateStatus(id: string, dto: UpdateSampleStatusDto, user: AuthenticatedUser) {
    return this.dataSource.transaction(async (manager) => {
      const samples = manager.getRepository(LabSample);
      // Serializa los cambios concurrentes de una misma muestra.
      const sample = await samples.findOne({ where: { id }, lock: { mode: 'pessimistic_write' } });
      if (!sample) throw new NotFoundException('Muestra no encontrada');

      const current = await manager.getRepository(SampleStatus).findOneBy({ id: sample.statusId });
      if (!current) throw new InternalServerErrorException('Estado actual de muestra no encontrado');

      const allowed = TRANSICIONES_VALIDAS[current.code as SampleStatusCode] ?? [];
      if (!allowed.includes(dto.toStatus)) {
        throw new ConflictException(`Transición inválida: ${current.code} → ${dto.toStatus}`);
      }
      if (dto.toStatus === SampleStatusCode.RECHAZADA && !dto.rejectionReason?.trim()) {
        throw new BadRequestException('El motivo de rechazo es obligatorio');
      }

      const next = await this.getStatus(manager, dto.toStatus);
      sample.statusId = next.id;
      if (dto.toStatus === SampleStatusCode.RECIBIDA) sample.receivedByUserId = user.userId;
      if (dto.toStatus === SampleStatusCode.RECHAZADA) sample.rejectionReason = dto.rejectionReason!.trim();
      await samples.save(sample);

      await this.audit.logSampleEvent({
        sampleId: sample.id, orderId: sample.orderId,
        fromStatus: current.code, toStatus: next.code,
        userId: user.userId, role: user.role, note: dto.observation,
        details: sample.rejectionReason ? { rejectionReason: sample.rejectionReason } : undefined,
      });
      return this.loadSample(manager, sample.id);
    });
  }

  private async getStatus(manager: EntityManager, code: SampleStatusCode) {
    const status = await manager.getRepository(SampleStatus).findOneBy({ code });
    if (!status) throw new InternalServerErrorException(`Estado de muestra no configurado: ${code}`);
    return status;
  }

  private loadSample(manager: EntityManager, id: string) {
    return manager.getRepository(LabSample).findOneOrFail({
      where: { id }, relations: { status: true, sampleType: true },
    });
  }
}
