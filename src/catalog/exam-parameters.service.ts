import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditService } from '../audit/audit.service';
import type { AuthenticatedUser } from '../auth/interfaces/jwt-payload.interface';
import { logCatalogChange, rethrowDbError } from './catalog.helpers';
import {
  CreateExamParameterDto,
  UpdateExamParameterDto,
} from './dto/exam-parameter.dto';
import { Exam } from './entities/exam.entity';
import { ExamParameter } from './entities/exam-parameter.entity';

@Injectable()
export class ExamParametersService {
  constructor(
    @InjectRepository(ExamParameter)
    private readonly parameters: Repository<ExamParameter>,
    @InjectRepository(Exam) private readonly exams: Repository<Exam>,
    private readonly audit: AuditService,
  ) {}

  async create(dto: CreateExamParameterDto, user: AuthenticatedUser) {
    if (!(await this.exams.existsBy({ id: dto.examId }))) {
      throw new NotFoundException('Examen no encontrado');
    }
    this.checkRange(dto.refMin, dto.refMax);
    const saved = await this.parameters
      .save(this.parameters.create(dto))
      .catch(rethrowDbError);
    await logCatalogChange(
      this.audit,
      'CREATE',
      'exam_parameter',
      saved.id,
      user,
      {
        examId: dto.examId,
      },
    );
    return saved;
  }

  findAll(examId?: string) {
    return this.parameters.find({
      where: examId ? { examId } : {},
      order: { examId: 'ASC', sortOrder: 'ASC' },
    });
  }

  async findOne(id: string) {
    const parameter = await this.parameters.findOneBy({ id });
    if (!parameter) throw new NotFoundException('Parámetro no encontrado');
    return parameter;
  }

  async update(
    id: string,
    dto: UpdateExamParameterDto,
    user: AuthenticatedUser,
  ) {
    const parameter = await this.findOne(id);
    const merged = this.parameters.merge(parameter, dto);
    this.checkRange(merged.refMin, merged.refMax);
    const saved = await this.parameters.save(merged).catch(rethrowDbError);
    await logCatalogChange(this.audit, 'UPDATE', 'exam_parameter', id, user, {
      examId: parameter.examId,
      fields: Object.keys(dto),
    });
    return saved;
  }

  async remove(id: string, user: AuthenticatedUser) {
    const parameter = await this.findOne(id);
    await this.parameters.remove(parameter).catch(rethrowDbError);
    await logCatalogChange(this.audit, 'DELETE', 'exam_parameter', id, user, {
      examId: parameter.examId,
    });
    return { id, deleted: true };
  }

  private checkRange(refMin?: number | null, refMax?: number | null) {
    if (refMin != null && refMax != null && refMin > refMax) {
      throw new BadRequestException('ref_min no puede ser mayor que ref_max');
    }
  }
}
