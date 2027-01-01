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
import {
  CreateCatalogItemDto,
  UpdateCatalogItemDto,
} from './dto/catalog-item.dto';
import { ExamCategory } from './entities/exam-category.entity';

@Injectable()
export class ExamCategoriesService {
  constructor(
    @InjectRepository(ExamCategory)
    private readonly categories: Repository<ExamCategory>,
    private readonly audit: AuditService,
  ) {}

  async create(dto: CreateCatalogItemDto, user: AuthenticatedUser) {
    await this.checkCode(dto.code);
    const saved = await this.categories
      .save(this.categories.create(dto))
      .catch(rethrowDbError);
    await logCatalogChange(
      this.audit,
      'CREATE',
      'exam_category',
      saved.id,
      user,
    );
    return saved;
  }

  findAll() {
    return this.categories.find({ order: { name: 'ASC' } });
  }

  async findOne(id: string) {
    const category = await this.categories.findOneBy({ id });
    if (!category) throw new NotFoundException('Área de examen no encontrada');
    return category;
  }

  async update(id: string, dto: UpdateCatalogItemDto, user: AuthenticatedUser) {
    const category = await this.findOne(id);
    if (dto.code && dto.code !== category.code) await this.checkCode(dto.code);
    const saved = await this.categories
      .save(this.categories.merge(category, dto))
      .catch(rethrowDbError);
    await logCatalogChange(this.audit, 'UPDATE', 'exam_category', id, user, {
      fields: Object.keys(dto),
    });
    return saved;
  }

  async remove(id: string, user: AuthenticatedUser) {
    const category = await this.findOne(id);
    await this.categories.remove(category).catch(rethrowDbError);
    await logCatalogChange(this.audit, 'DELETE', 'exam_category', id, user, {
      code: category.code,
    });
    return { id, deleted: true };
  }

  private async checkCode(code: string) {
    if (await this.categories.existsBy({ code })) {
      throw new ConflictException('Ya existe un área de examen con ese código');
    }
  }
}
