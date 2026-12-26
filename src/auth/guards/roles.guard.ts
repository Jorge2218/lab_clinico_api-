import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { AuditService } from '../../audit/audit.service';
import { AuthAccessEventType } from '../../audit/schemas/auth-access-event.schema';
import { RoleCode } from '../../common/enums';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { AuthenticatedUser } from '../interfaces/jwt-payload.interface';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly auditService: AuditService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<RoleCode[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    // Si la ruta no pide @Roles(), deja pasar
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: AuthenticatedUser }>();
    const user = request.user;

    if (user && requiredRoles.includes(user.role)) {
      return true;
    }

    // CP-01: registrar el intento bloqueado en MongoDB (auth_access_events)
    await this.auditService.logAuthEvent({
      eventType: AuthAccessEventType.ACCESS_DENIED,
      userId: user?.userId,
      role: user?.role,
      endpoint: `${request.method} ${request.originalUrl}`,
      ip: request.ip,
      userAgent: request.headers['user-agent'],
      details: {
        requiredRoles,
        reason: user ? 'Rol sin permiso' : 'Usuario no autenticado',
      },
    });

    throw new ForbiddenException('No tienes permiso para realizar esta acción');
  }
}