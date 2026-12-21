import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('permissions')
export class Permission {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true, length: 60 })
  code!: string;

  @Column({ length: 40 })
  module!: string;

  @Column({ type: 'varchar', length: 200, default: '' })
  description!: string;
}