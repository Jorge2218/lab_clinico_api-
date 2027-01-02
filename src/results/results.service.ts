import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { InjectRepository } from '@nestjs/typeorm';
import { Model } from 'mongoose';
import { DataSource, EntityManager, In, Not, Repository } from 'typeorm';
import { AuditService } from '../audit/audit.service';
import type { AuthenticatedUser } from '../auth/interfaces/jwt-payload.interface';
import { ExamParameter } from '../catalog/entities/exam-parameter.entity';
import { Exam } from '../catalog/entities/exam.entity';
import { SampleStatus } from '../common/entities/sample-status.entity';
import { SampleStatusCode, TRANSICIONES_VALIDAS } from '../common/enums';
import {
  OrderItem,
  OrderItemStatus,
} from '../orders/entities/order-item.entity';
import {
  CorrectResultDto,
  CreateResultDto,
  ReviewResultDto,
} from './dto/result.dto';
import { Result, ReviewStatus } from './entities/result.entity';
import { ResultSampleReference } from './entities/sample-reference.entity';
import { isOutOfRange } from './results.helpers';
import {
  ResultEventType,
  ResultReviewHistory,
  ResultReviewHistoryDocument,
} from './schemas/result-review-history.schema';

interface LockedSample {
  sample: ResultSampleReference;
  status: SampleStatusCode;
}

@Injectable()
export class ResultsService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Result) private readonly results: Repository<Result>,
    @InjectModel(ResultReviewHistory.name)
    private readonly history: Model<ResultReviewHistoryDocument>,
    private readonly audit: AuditService,
  ) {}

  // Laboratorio carga un resultado. Cuando la muestra tiene todos sus
  // parámetros cargados, pasa a resultado_cargado.
  create(dto: CreateResultDto, user: AuthenticatedUser) {
    return this.dataSource.transaction(async (manager) => {
      const locked = await this.lockSample(manager, dto.sampleId);
      this.requireStatus(locked, [SampleStatusCode.EN_ANALISIS]);
      const parameter = await this.checkParameter(manager, dto, locked.sample);

      const repo = manager.getRepository(Result);
      const { sampleId, orderItemId, parameterId } = dto;
      if (await repo.existsBy({ sampleId, orderItemId, parameterId })) {
        throw new ConflictException(
          'Ese parámetro ya tiene un resultado en esta muestra; hay que corregirlo',
        );
      }

      const result = await repo.save(
        repo.create({
          sampleId,
          orderItemId,
          parameterId,
          value: dto.value,
          unit: parameter.unit,
          isOutOfRange: isOutOfRange(dto.value, parameter),
          loadedByUserId: user.userId,
          reviewStatus: ReviewStatus.PENDIENTE,
        }),
      );

      const sampleStatus = await this.markLoadedIfComplete(
        manager,
        locked,
        user,
      );
      await this.logEvent(ResultEventType.LOADED, result, locked.sample, user, {
        newValue: result.value,
      });
      return { ...result, sampleStatus };
    });
  }

  // Laboratorio corrige un resultado pendiente o devuelto
  correct(id: string, dto: CorrectResultDto, user: AuthenticatedUser) {
    return this.dataSource.transaction(async (manager) => {
      const { result, locked } = await this.lockResult(manager, id);
      this.requireStatus(locked, [
        SampleStatusCode.EN_ANALISIS,
        SampleStatusCode.RESULTADO_CARGADO,
      ]);
      if (result.reviewStatus === ReviewStatus.APROBADO) {
        throw new ConflictException(
          'El resultado ya fue aprobado y no se puede corregir',
        );
      }

      const parameter = await manager
        .getRepository(ExamParameter)
        .findOneByOrFail({ id: result.parameterId });
      const previousValue = result.value;
      result.value = dto.value;
      result.isOutOfRange = isOutOfRange(dto.value, parameter);
      result.loadedByUserId = user.userId;
      result.reviewStatus = ReviewStatus.PENDIENTE;
      const saved = await manager.getRepository(Result).save(result);

      const sampleStatus = await this.markLoadedIfComplete(
        manager,
        locked,
        user,
      );
      await this.logEvent(
        ResultEventType.CORRECTED,
        saved,
        locked.sample,
        user,
        { previousValue, newValue: saved.value, comment: dto.comment },
      );
      return { ...saved, sampleStatus };
    });
  }

  // Revision aprueba o devuelve. Con todos los resultados aprobados la muestra
  // pasa a validada; con uno devuelto regresa a en_analisis.
  review(id: string, dto: ReviewResultDto, user: AuthenticatedUser) {
    return this.dataSource.transaction(async (manager) => {
      const { result, locked } = await this.lockResult(manager, id);
      this.requireStatus(locked, [SampleStatusCode.RESULTADO_CARGADO]);
      if (result.reviewStatus !== ReviewStatus.PENDIENTE) {
        throw new ConflictException('El resultado ya fue revisado');
      }

      const approved = dto.decision === ReviewStatus.APROBADO;
      result.reviewStatus = dto.decision;
      result.reviewNotes = dto.notes ?? null;
      result.validatedByUserId = approved ? user.userId : null;
      result.validatedAt = approved ? new Date() : null;
      const repo = manager.getRepository(Result);
      const saved = await repo.save(result);

      let sampleStatus = locked.status;
      if (!approved) {
        sampleStatus = await this.moveSample(
          manager,
          locked,
          SampleStatusCode.EN_ANALISIS,
          user,
          dto.notes,
        );
      } else if (
        !(await repo.existsBy({
          sampleId: result.sampleId,
          reviewStatus: Not(ReviewStatus.APROBADO),
        }))
      ) {
        sampleStatus = await this.moveSample(
          manager,
          locked,
          SampleStatusCode.VALIDADA,
          user,
        );
      }

      await this.logEvent(
        approved ? ResultEventType.APPROVED : ResultEventType.RETURNED,
        saved,
        locked.sample,
        user,
        { newValue: saved.value, comment: dto.notes },
      );
      return { ...saved, sampleStatus };
    });
  }

  findAll(filter: { sampleId?: string; orderId?: string }) {
    return this.results.find({
      where: {
        ...(filter.sampleId && { sampleId: filter.sampleId }),
        ...(filter.orderId && { orderItem: { orderId: filter.orderId } }),
      },
      relations: { parameter: true },
      order: { createdAt: 'ASC' },
    });
  }

  async findOne(id: string) {
    const result = await this.results.findOne({
      where: { id },
      relations: { parameter: true },
    });
    if (!result) throw new NotFoundException('Resultado no encontrado');
    return result;
  }

  async findHistory(id: string) {
    if (!(await this.results.existsBy({ id }))) {
      throw new NotFoundException('Resultado no encontrado');
    }
    return this.history
      .find({ resultId: id })
      .sort({ timestamp: 1 })
      .lean()
      .exec();
  }

  // Bloquea la fila de la muestra para que dos cambios no se crucen
  private async lockSample(
    manager: EntityManager,
    id: string,
  ): Promise<LockedSample> {
    const sample = await manager.getRepository(ResultSampleReference).findOne({
      where: { id },
      lock: { mode: 'pessimistic_write' },
    });
    if (!sample) throw new NotFoundException('Muestra no encontrada');
    const status = await manager
      .getRepository(SampleStatus)
      .findOneByOrFail({ id: sample.statusId });
    return { sample, status: status.code as SampleStatusCode };
  }

  private async lockResult(manager: EntityManager, id: string) {
    const repo = manager.getRepository(Result);
    const found = await repo.findOneBy({ id });
    if (!found) throw new NotFoundException('Resultado no encontrado');
    const locked = await this.lockSample(manager, found.sampleId);
    // Se lee otra vez: pudo cambiar mientras se esperaba el bloqueo
    const result = await repo.findOneByOrFail({ id });
    return { result, locked };
  }

  private requireStatus(locked: LockedSample, allowed: SampleStatusCode[]) {
    if (!allowed.includes(locked.status)) {
      throw new ConflictException(
        `La muestra está en "${locked.status}" y debe estar en "${allowed.join('" o "')}"`,
      );
    }
  }

  private async checkParameter(
    manager: EntityManager,
    dto: CreateResultDto,
    sample: ResultSampleReference,
  ) {
    const item = await manager
      .getRepository(OrderItem)
      .findOneBy({ id: dto.orderItemId });
    if (!item) throw new NotFoundException('Ítem de la orden no encontrado');
    if (item.orderId !== sample.orderId) {
      throw new BadRequestException(
        'El ítem no pertenece a la orden de la muestra',
      );
    }
    if (item.itemStatus === OrderItemStatus.CANCELADO) {
      throw new ConflictException('El ítem de la orden está cancelado');
    }

    const parameter = await manager.getRepository(ExamParameter).findOne({
      where: { id: dto.parameterId },
      relations: { exam: true },
    });
    if (!parameter) throw new NotFoundException('Parámetro no encontrado');
    if (parameter.examId !== item.examId) {
      throw new BadRequestException(
        'El parámetro no pertenece al examen de ese ítem',
      );
    }
    if (parameter.exam.sampleTypeId !== sample.sampleTypeId) {
      throw new BadRequestException('El examen requiere otro tipo de muestra');
    }
    return parameter;
  }

  // Pasa la muestra a resultado_cargado si no falta ningún parámetro de los
  // exámenes que usan ese tipo de muestra y no queda ningún devuelto
  private async markLoadedIfComplete(
    manager: EntityManager,
    locked: LockedSample,
    user: AuthenticatedUser,
  ) {
    if (locked.status !== SampleStatusCode.EN_ANALISIS) return locked.status;

    const { sample } = locked;
    const items = await manager.getRepository(OrderItem).findBy({
      orderId: sample.orderId,
      itemStatus: Not(OrderItemStatus.CANCELADO),
    });
    const exams = await manager.getRepository(Exam).find({
      where: {
        id: In(items.map((item) => item.examId)),
        sampleTypeId: sample.sampleTypeId,
      },
      relations: { parameters: true },
    });
    const loaded = await manager
      .getRepository(Result)
      .findBy({ sampleId: sample.id });

    const ready = new Set(
      loaded
        .filter((result) => result.reviewStatus !== ReviewStatus.DEVUELTO)
        .map((result) => result.parameterId),
    );
    const complete =
      loaded.every((result) => ready.has(result.parameterId)) &&
      exams.every((exam) => exam.parameters.every(({ id }) => ready.has(id)));
    if (!complete) return locked.status;

    return this.moveSample(
      manager,
      locked,
      SampleStatusCode.RESULTADO_CARGADO,
      user,
    );
  }

  private async moveSample(
    manager: EntityManager,
    { sample, status: from }: LockedSample,
    to: SampleStatusCode,
    user: AuthenticatedUser,
    note?: string,
  ) {
    if (!TRANSICIONES_VALIDAS[from].includes(to)) {
      throw new ConflictException(
        `La muestra no puede pasar de "${from}" a "${to}"`,
      );
    }
    const target = await manager
      .getRepository(SampleStatus)
      .findOneByOrFail({ code: to });
    await manager
      .getRepository(ResultSampleReference)
      .update(sample.id, { statusId: target.id });
    await this.audit.logSampleEvent({
      sampleId: sample.id,
      orderId: sample.orderId,
      fromStatus: from,
      toStatus: to,
      userId: user.userId,
      role: user.role,
      note,
    });
    return to;
  }

  private logEvent(
    eventType: ResultEventType,
    result: Result,
    sample: ResultSampleReference,
    user: AuthenticatedUser,
    change: { previousValue?: string; newValue?: string; comment?: string },
  ) {
    return this.history.create({
      resultId: result.id,
      sampleId: sample.id,
      orderId: sample.orderId,
      eventType,
      userId: user.userId,
      role: user.role,
      ...change,
    });
  }
}
