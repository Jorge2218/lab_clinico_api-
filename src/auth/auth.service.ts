import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AuditService } from '../audit/audit.service';
import { AuthAccessEventType } from '../audit/schemas/auth-access-event.schema';
import { RoleCode } from '../common/enums';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';

export interface RequestMeta {
  endpoint?: string;
  ip?: string;
  userAgent?: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly auditService: AuditService,
  ) {}

  async login(dto: LoginDto, meta: RequestMeta = {}) {
    const email = dto.email.trim().toLowerCase();
    const user = await this.usersService.findByEmailWithPassword(email);

    if (!user || !user.isActive) {
      await this.auditService.logAuthEvent({
        eventType: AuthAccessEventType.LOGIN_FAILED,
        userId: user?.id,
        role: user?.role?.code,
        endpoint: meta.endpoint,
        ip: meta.ip,
        userAgent: meta.userAgent,
        details: {
          reason: !user ? 'Usuario no existe' : 'Usuario inactivo',
        },
      });
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const passwordOk = await bcrypt.compare(dto.password, user.password);
    if (!passwordOk) {
      await this.auditService.logAuthEvent({
        eventType: AuthAccessEventType.LOGIN_FAILED,
        userId: user.id,
        role: user.role.code,
        endpoint: meta.endpoint,
        ip: meta.ip,
        userAgent: meta.userAgent,
        details: { reason: 'Contraseña incorrecta' },
      });
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const roleCode = user.role.code as RoleCode;
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      username: user.username,
      role: roleCode,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    await this.auditService.logAuthEvent({
      eventType: AuthAccessEventType.LOGIN_SUCCESS,
      userId: user.id,
      role: roleCode,
      endpoint: meta.endpoint,
      ip: meta.ip,
      userAgent: meta.userAgent,
    });

    return {
      accessToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        role: roleCode,
      },
    };
  }
}