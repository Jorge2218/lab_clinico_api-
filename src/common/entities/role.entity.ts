import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true, length: 30 })
  code!: string;

  @Column({ length: 60 })
  name!: string;

  @Column({ type: 'varchar', length: 200, default: '' })
  description!: string;
}