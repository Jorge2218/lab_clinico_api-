import { RoleCode } from '../../common/enums';

export interface JwtPayload {
  sub: string;      // UUID del usuario en PostgreSQL
  email: string;
  username: string;
  role: RoleCode;
}

export interface AuthenticatedUser {
  userId: string;
  email: string;
  username: string;
  role: RoleCode;
}