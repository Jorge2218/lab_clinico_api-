import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from '../entities/role.entity';
import { Permission } from '../entities/permission.entity';
import { RolePermission } from '../entities/role-permission.entity';
import { SampleStatus } from '../entities/sample-status.entity';
import { RoleCode, SampleStatusCode } from '../enums';

@Injectable()
export class BaseSeedService implements OnModuleInit {
  private readonly logger = new Logger(BaseSeedService.name);

  constructor(
    @InjectRepository(Role)
    private readonly roleRepo: Repository<Role>,
    @InjectRepository(Permission)
    private readonly permissionRepo: Repository<Permission>,
    @InjectRepository(RolePermission)
    private readonly rolePermissionRepo: Repository<RolePermission>,
    @InjectRepository(SampleStatus)
    private readonly statusRepo: Repository<SampleStatus>,
  ) {}

  async onModuleInit() {
    await this.seedRolesAndPermissions();
    await this.seedSampleStatuses();
    this.logger.log('Seed base verificado (roles, permisos, estados)');
  }

  private async seedRolesAndPermissions() {
    const rolesData = [
      { code: RoleCode.ADMIN, name: 'Administrador', description: 'Gestiona usuarios, roles y catálogo; no ve ni cambia resultados' },
      { code: RoleCode.RECEPCION, name: 'Recepción', description: 'Registra pacientes y órdenes; entrega informes' },
      { code: RoleCode.LABORATORIO, name: 'Laboratorio', description: 'Recibe muestras, cambia estados y carga resultados' },
      { code: RoleCode.REVISION, name: 'Responsable de revisión', description: 'Valida o devuelve resultados y genera informes' },
      { code: RoleCode.AUDITOR, name: 'Auditor', description: 'Solo consulta historial y trazabilidad' },
    ];

    for (const data of rolesData) {
      const exists = await this.roleRepo.findOne({ where: { code: data.code } });
      if (!exists) await this.roleRepo.save(this.roleRepo.create(data));
    }

    const permissionsData = [
      { code: 'users:manage', module: 'users', description: 'Crear, editar y desactivar usuarios' },
      { code: 'catalog:manage', module: 'catalog', description: 'Gestionar tipos de muestra, áreas, exámenes y parámetros' },
      { code: 'catalog:read', module: 'catalog', description: 'Consultar catálogo de exámenes' },
      { code: 'patients:write', module: 'patients', description: 'Crear y editar pacientes' },
      { code: 'patients:read', module: 'patients', description: 'Consultar pacientes' },
      { code: 'orders:write', module: 'orders', description: 'Crear órdenes de exámenes' },
      { code: 'orders:read', module: 'orders', description: 'Consultar órdenes y estado de muestras' },
      { code: 'samples:update', module: 'samples', description: 'Recibir muestras y cambiar su estado' },
      { code: 'samples:read', module: 'samples', description: 'Consultar muestras' },
      { code: 'results:load', module: 'results', description: 'Cargar y corregir resultados' },
      { code: 'results:review', module: 'results', description: 'Aprobar o devolver resultados' },
      { code: 'results:read', module: 'results', description: 'Ver resultados clínicos' },
      { code: 'reports:generate', module: 'reports', description: 'Generar informe validado' },
      { code: 'reports:deliver', module: 'reports', description: 'Consultar y registrar entrega de informes' },
      { code: 'audit:read', module: 'audit', description: 'Consultar colecciones de auditoría en MongoDB' },
    ];

    for (const data of permissionsData) {
      const exists = await this.permissionRepo.findOne({ where: { code: data.code } });
      if (!exists) await this.permissionRepo.save(this.permissionRepo.create(data));
    }

    // Matriz de permisos del Taller 02 (admin NO tiene results:*)
    const matrix: Record<RoleCode, string[]> = {
      [RoleCode.ADMIN]: ['users:manage', 'catalog:manage', 'catalog:read', 'audit:read'],
      [RoleCode.RECEPCION]: ['catalog:read', 'patients:write', 'patients:read', 'orders:write', 'orders:read', 'samples:read', 'reports:deliver'],
      [RoleCode.LABORATORIO]: ['catalog:read', 'patients:read', 'orders:read', 'samples:update', 'samples:read', 'results:load', 'results:read'],
      [RoleCode.REVISION]: ['catalog:read', 'patients:read', 'orders:read', 'samples:read', 'results:review', 'results:read', 'reports:generate'],
      [RoleCode.AUDITOR]: ['audit:read'],
    };

    for (const [roleCode, permCodes] of Object.entries(matrix)) {
      const role = await this.roleRepo.findOne({ where: { code: roleCode } });
      if (!role) continue;
      for (const permCode of permCodes) {
        const perm = await this.permissionRepo.findOne({ where: { code: permCode } });
        if (!perm) continue;
        const exists = await this.rolePermissionRepo.findOne({
          where: { roleId: role.id, permissionId: perm.id },
        });
        if (!exists) {
          await this.rolePermissionRepo.save(
            this.rolePermissionRepo.create({ roleId: role.id, permissionId: perm.id }),
          );
        }
      }
    }
  }

  private async seedSampleStatuses() {
    const statuses = [
      { code: SampleStatusCode.REGISTRADA, label: 'Registrada', sortOrder: 1, isTerminal: false },
      { code: SampleStatusCode.RECIBIDA, label: 'Recibida', sortOrder: 2, isTerminal: false },
      { code: SampleStatusCode.EN_ANALISIS, label: 'En análisis', sortOrder: 3, isTerminal: false },
      { code: SampleStatusCode.RESULTADO_CARGADO, label: 'Resultado cargado', sortOrder: 4, isTerminal: false },
      { code: SampleStatusCode.VALIDADA, label: 'Validada', sortOrder: 5, isTerminal: false },
      { code: SampleStatusCode.ENTREGADA, label: 'Entregada', sortOrder: 6, isTerminal: true },
      { code: SampleStatusCode.RECHAZADA, label: 'Rechazada', sortOrder: 7, isTerminal: true },
    ];

    for (const data of statuses) {
      const exists = await this.statusRepo.findOne({ where: { code: data.code } });
      if (!exists) await this.statusRepo.save(this.statusRepo.create(data));
    }
  }
}