import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditService } from '../audit/audit.service';
import type { AuthenticatedUser } from '../auth/interfaces/jwt-payload.interface';
import { logCatalogChange, rethrowDbError } from './catalog.helpers';
import { CreateExamDto, UpdateExamDto } from './dto/exam.dto';
import { ExamCategoriesService } from './exam-categories.service';
import { Exam } from './entities/exam.entity';
import { SampleTypesService } from './sample-types.service';

@Injectable()
export class ExamsService {
  constructor(
    @InjectRepository(Exam) private readonly exams: Repository<Exam>,
    private readonly categories: ExamCategoriesService,
    private readonly sampleTypes: SampleTypesService,
    private readonly audit: AuditService,
  ) {}

  async create(dto: CreateExamDto, user: AuthenticatedUser) {
    await this.checkCode(dto.code);
    // 404 si el área o el tipo de muestra no existen
    await this.categories.findOne(dto.categoryId);
    await this.sampleTypes.findOne(dto.sampleTypeId);
    const exam = await this.exams
      .save(this.exams.create(dto))
      .catch(rethrowDbError);
    await logCatalogChange(this.audit, 'CREATE', 'exam', exam.id, user);
    return this.findOne(exam.id);
  }

  findAll(categoryId?: string, sampleTypeId?: string) {
    // TypeORM 1.x lanza error con undefined en where: solo se agregan los filtros enviados
    return this.exams.find({
      where: {
        ...(categoryId && { categoryId }),
        ...(sampleTypeId && { sampleTypeId }),
      },
      relations: { category: true, sampleType: true },
      order: { name: 'ASC' },
    });
  }

  async findOne(id: string) {
    const exam = await this.exams.findOne({
      where: { id },
      relations: { category: true, sampleType: true, parameters: true },
      order: { parameters: { sortOrder: 'ASC' } },
    });
    if (!exam) throw new NotFoundException('Examen no encontrado');
    return exam;
  }

  async update(id: string, dto: UpdateExamDto, user: AuthenticatedUser) {
    const exam = await this.exams.findOneBy({ id });
    if (!exam) throw new NotFoundException('Examen no encontrado');
    if (dto.code && dto.code !== exam.code) await this.checkCode(dto.code);
    if (dto.categoryId) await this.categories.findOne(dto.categoryId);
    if (dto.sampleTypeId) await this.sampleTypes.findOne(dto.sampleTypeId);
    await this.exams.save(this.exams.merge(exam, dto)).catch(rethrowDbError);
    await logCatalogChange(this.audit, 'UPDATE', 'exam', id, user, {
      fields: Object.keys(dto),
    });
    return this.findOne(id);
  }

  // Sus parámetros se borran solos (ON DELETE CASCADE)
  async remove(id: string, user: AuthenticatedUser) {
    const exam = await this.exams.findOneBy({ id });
    if (!exam) throw new NotFoundException('Examen no encontrado');
    await this.exams.remove(exam).catch(rethrowDbError);
    await logCatalogChange(this.audit, 'DELETE', 'exam', id, user, {
      code: exam.code,
    });
    return { id, deleted: true };
  }

  private async checkCode(code: string) {
    if (await this.exams.existsBy({ code })) {
      throw new ConflictException('Ya existe un examen con ese código');
    }
  }
}
