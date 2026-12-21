import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Role } from '../entities/role.entity';
import { Permission } from '../entities/permission.entity';
import { RolePermission } from '../entities/role-permission.entity';
import { SampleStatus } from '../entities/sample-status.entity';
import { BaseSeedService } from './base-seed.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Role, Permission, RolePermission, SampleStatus]),
  ],
  providers: [BaseSeedService],
  exports: [TypeOrmModule],
})
export class SeedModule {}