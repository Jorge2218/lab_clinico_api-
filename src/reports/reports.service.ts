import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { randomUUID } from 'node:crypto';
import { DataSource, EntityManager, In, Not } from 'typeorm';
import { AuditService } from '../audit/audit.service';
import type { AuthenticatedUser } from '../auth/interfaces/jwt-payload.interface';
import { Exam } from '../catalog/entities/exam.entity';
import { SampleStatus } from '../common/entities/sample-status.entity';
import { SampleStatusCode } from '../common/enums';
import { OrderItemStatus } from '../orders/entities/order-item.entity';
import { LabOrder, OrderStatus } from '../orders/entities/order.entity';
import { Result, ReviewStatus } from '../results/entities/result.entity';
import { LabSample } from '../samples/sample.entity';
import { CreateReportDto, DeliverReportDto } from './dto/report.dto';
import { Report, ReportStatus } from './report.entity';
import {
  ReportDeliveryLog, ReportDeliveryLogDocument, ReportEventType,
} from './schemas/report-delivery-log.schema';

@Injectable()
export class ReportsService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectModel(ReportDeliveryLog.name)
    private readonly logs: Model<ReportDeliveryLogDocument>,
    private readonly audit: AuditService,
  ) {}

  async create({ orderId }: CreateReportDto, user: AuthenticatedUser) {
    const report = await this.dataSource.transaction(async (manager) => {
      // Bloquea la orden para no generar dos informes a la vez
      const order = await manager.getRepository(LabOrder).findOne({
        where: { id: orderId }, lock: { mode: 'pessimistic_write' },
      });
      if (!order) throw new NotFoundException('Orden no encontrada');

      const repo = manager.getRepository(Report);
      if (await repo.existsBy({ orderId, status: Not(ReportStatus.ANULADO) })) {
        throw new ConflictException('La orden ya tiene un informe');
      }

      const { samples, results, items } = await this.loadOrderData(manager, orderId);
      if (!samples.length || samples.some((s) => s.status.code !== SampleStatusCode.VALIDADA)) {
        throw new ConflictException('Todas las muestras deben estar validadas');
      }
      const complete =
        items.length > 0 &&
        items.every((item) => results.some((r) => r.orderItemId === item.id)) &&
        results.every((r) => r.reviewStatus === ReviewStatus.APROBADO);
      if (!complete) {
        throw new ConflictException('Faltan resultados o no están aprobados');
      }

      return repo.save(repo.create({
        reportNumber: `INF-${randomUUID().toUpperCase()}`,
        orderId,
        generatedByUserId: user.userId,
        generatedAt: new Date(),
        status: ReportStatus.GENERADO,
      }));
    });

    await this.log(ReportEventType.GENERATED, report, user);
    return this.consolidate(report);
  }

  async view(id: string, user: AuthenticatedUser) {
    const report = await this.dataSource.getRepository(Report).findOneBy({ id });
    if (!report) throw new NotFoundException('Informe no encontrado');
    await this.log(ReportEventType.VIEWED, report, user);
    return this.consolidate(report);
  }

  async deliver(id: string, dto: DeliverReportDto, user: AuthenticatedUser) {
    const { report, changed } = await this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(Report);
      const report = await repo.findOne({ where: { id }, lock: { mode: 'pessimistic_write' } });
      if (!report) throw new NotFoundException('Informe no encontrado');
      if (report.status !== ReportStatus.GENERADO) {
        throw new ConflictException(`El informe está ${report.status}`);
      }

      const { samples } = await this.loadOrderData(manager, report.orderId);
      if (!samples.length || samples.some((s) => s.status.code !== SampleStatusCode.VALIDADA)) {
        throw new ConflictException('Todas las muestras deben estar validadas');
      }
      const delivered = await manager.getRepository(SampleStatus)
        .findOneByOrFail({ code: SampleStatusCode.ENTREGADA });
      const ids = samples.map((s) => s.id);
      await manager.getRepository(LabSample).update({ id: In(ids) }, { statusId: delivered.id });
      await manager.getRepository(LabOrder)
        .update(report.orderId, { orderStatus: OrderStatus.COMPLETADA });

      report.status = ReportStatus.ENTREGADO;
      report.deliveredByUserId = user.userId;
      report.deliveredAt = new Date();
      report.deliveredTo = dto.deliveredTo;
      return { report: await repo.save(report), changed: ids };
    });

    for (const sampleId of changed) {
      await this.audit.logSampleEvent({
        sampleId, orderId: report.orderId,
        fromStatus: SampleStatusCode.VALIDADA, toStatus: SampleStatusCode.ENTREGADA,
        userId: user.userId, role: user.role,
      });
    }
    await this.log(ReportEventType.DELIVERED, report, user, dto.channel);
    return this.consolidate(report);
  }

  // Las muestras rechazadas y los exámenes cancelados no entran en el informe
  private async loadOrderData(manager: EntityManager, orderId: string) {
    const order = await manager.getRepository(LabOrder).findOneOrFail({
      where: { id: orderId },
      relations: { patient: true, items: true },
    });
    const allSamples = await manager.getRepository(LabSample).find({
      where: { orderId }, relations: { status: true, sampleType: true },
    });
    const samples = allSamples.filter((s) => s.status.code !== SampleStatusCode.RECHAZADA);
    const results = samples.length
      ? await manager.getRepository(Result).find({
          where: { sampleId: In(samples.map((s) => s.id)) },
          relations: { parameter: true },
        })
      : [];
    const items = order.items.filter((i) => i.itemStatus !== OrderItemStatus.CANCELADO);
    return { order, samples, results, items };
  }

  private async consolidate(report: Report) {
    const { order, samples, results, items } =
      await this.loadOrderData(this.dataSource.manager, report.orderId);
    const exams = await this.dataSource.getRepository(Exam)
      .findBy({ id: In(items.map((i) => i.examId)) });
    return {
      ...report,
      orderNumber: order.orderNumber,
      patient: order.patient,
      samples: samples.map((s) => ({
        sampleCode: s.sampleCode, type: s.sampleType.name, status: s.status.code,
      })),
      exams: items.map((item) => ({
        exam: exams.find((e) => e.id === item.examId)?.name,
        results: results
          .filter((r) => r.orderItemId === item.id)
          .map((r) => ({
            parameter: r.parameter.name,
            value: r.value,
            unit: r.unit,
            refMin: r.parameter.refMin,
            refMax: r.parameter.refMax,
            refText: r.parameter.refText,
            isOutOfRange: r.isOutOfRange,
          })),
      })),
    };
  }

  private log(eventType: ReportEventType, report: Report, user: AuthenticatedUser, channel?: string) {
    return this.logs.create({
      reportId: report.id, orderId: report.orderId, eventType,
      userId: user.userId, role: user.role, channel,
    });
  }
}
