import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditService } from '../audit/audit.service';
import type { AuthenticatedUser } from '../auth/interfaces/jwt-payload.interface';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { Patient } from './patient.entity';

@Injectable()
export class PatientsService {
  constructor(
    @InjectRepository(Patient) private readonly patients: Repository<Patient>,
    private readonly audit: AuditService,
  ) {}

  async create(dto: CreatePatientDto, user: AuthenticatedUser) {
    await this.checkCedula(dto.cedula);
    const patient = await this.patients.save(this.patients.create(dto));
    await this.log('CREATE', patient.id, user);
    return patient;
  }

  findAll(search?: string) {
    const query = this.patients.createQueryBuilder('p').orderBy('p.lastName');
    if (search) {
      query.where(
        "p.cedula ILIKE :q OR CONCAT(p.firstName, ' ', p.lastName) ILIKE :q",
        { q: `%${search}%` },
      );
    }
    return query.getMany();
  }

  async findOne(id: string) {
    const patient = await this.patients.findOneBy({ id });
    if (!patient) throw new NotFoundException('Paciente no encontrado');
    return patient;
  }

  async update(id: string, dto: UpdatePatientDto, user: AuthenticatedUser) {
    const patient = await this.findOne(id);
    if (dto.cedula && dto.cedula !== patient.cedula) {
      await this.checkCedula(dto.cedula);
    }
    const saved = await this.patients.save(this.patients.merge(patient, dto));
    await this.log('UPDATE', id, user, { fields: Object.keys(dto) });
    return saved;
  }

  async deactivate(id: string, user: AuthenticatedUser) {
    const patient = await this.findOne(id);
    patient.isActive = false;
    const saved = await this.patients.save(patient);
    await this.log('DEACTIVATE', id, user);
    return saved;
  }

  private async checkCedula(cedula: string) {
    if (await this.patients.existsBy({ cedula })) {
      throw new ConflictException('Ya existe un paciente con esa cédula');
    }
  }

  private log(action: string, entityId: string, user: AuthenticatedUser, details?: Record<string, unknown>) {
    return this.audit.logAudit({
      userId: user.userId,
      role: user.role,
      action,
      entity: 'patient',
      entityId,
      details,
    });
  }
}