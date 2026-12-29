import { ConflictException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { AuditService } from '../audit/audit.service';
import type { AuthenticatedUser } from '../auth/interfaces/jwt-payload.interface';
import { RoleCode } from '../common/enums';

// Matriz del Taller 02 (seed): todos tienen catalog:read menos auditor.
// Solo admin tiene catalog:manage (crear, editar y eliminar).
export const CATALOG_READ_ROLES = [
  RoleCode.ADMIN,
  RoleCode.RECEPCION,
  RoleCode.LABORATORIO,
  RoleCode.REVISION,
];

export type CatalogEntity =
  'sample_type' | 'exam_category' | 'exam' | 'exam_parameter';

// Registra en MongoDB (audit_logs) cada cambio del catálogo (CP-03)
export function logCatalogChange(
  audit: AuditService,
  action: 'CREATE' | 'UPDATE' | 'DELETE',
  entity: CatalogEntity,
  entityId: string,
  user: AuthenticatedUser,
  details?: Record<string, unknown>,
) {
  return audit.logAudit({
    userId: user.userId,
    role: user.role,
    action,
    entity,
    entityId,
    details,
  });
}

// Convierte los errores de PostgreSQL en respuestas 409 entendibles
export function rethrowDbError(error: unknown): never {
  if (error instanceof QueryFailedError) {
    const code = (error.driverError as { code?: string } | undefined)?.code;
    if (code === '23505') {
      throw new ConflictException('Ya existe un registro con ese código');
    }
    // 23503 = foreign_key_violation, 23001 = restrict_violation (ON DELETE RESTRICT)
    if (code === '23503' || code === '23001') {
      throw new ConflictException(
        'No se puede eliminar: otros registros dependen de este',
      );
    }
  }
  throw error;
}
