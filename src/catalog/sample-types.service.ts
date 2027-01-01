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
import { SampleType } from './entities/sample-type.entity';

@Injectable()
export class SampleTypesService {
  constructor(
    @InjectRepository(SampleType)
    private readonly sampleTypes: Repository<SampleType>,
    private readonly audit: AuditService,
  ) {}

  async create(dto: CreateCatalogItemDto, user: AuthenticatedUser) {
    await this.checkCode(dto.code);
    const saved = await this.sampleTypes
      .save(this.sampleTypes.create(dto))
      .catch(rethrowDbError);
    await logCatalogChange(this.audit, 'CREATE', 'sample_type', saved.id, user);
    return saved;
  }

  findAll() {
    return this.sampleTypes.find({ order: { name: 'ASC' } });
  }

  async findOne(id: string) {
    const sampleType = await this.sampleTypes.findOneBy({ id });
    if (!sampleType)
      throw new NotFoundException('Tipo de muestra no encontrado');
    return sampleType;
  }

  async update(id: string, dto: UpdateCatalogItemDto, user: AuthenticatedUser) {
    const sampleType = await this.findOne(id);
    if (dto.code && dto.code !== sampleType.code)
      await this.checkCode(dto.code);
    const saved = await this.sampleTypes
      .save(this.sampleTypes.merge(sampleType, dto))
      .catch(rethrowDbError);
    await logCatalogChange(this.audit, 'UPDATE', 'sample_type', id, user, {
      fields: Object.keys(dto),
    });
    return saved;
  }

  async remove(id: string, user: AuthenticatedUser) {
    const sampleType = await this.findOne(id);
    await this.sampleTypes.remove(sampleType).catch(rethrowDbError);
    await logCatalogChange(this.audit, 'DELETE', 'sample_type', id, user, {
      code: sampleType.code,
    });
    return { id, deleted: true };
  }

  private async checkCode(code: string) {
    if (await this.sampleTypes.existsBy({ code })) {
      throw new ConflictException(
        'Ya existe un tipo de muestra con ese código',
      );
    }
  }
}
