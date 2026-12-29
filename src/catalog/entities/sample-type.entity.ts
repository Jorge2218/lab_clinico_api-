import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

// Tipos de muestra: sangre venosa, orina, heces, hisopado, etc.
@Entity('sample_types')
export class SampleType {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true, length: 30 })
  code!: string;

  @Column({ length: 100 })
  name!: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  description!: string | null;

  @Column({ name: 'is_active', default: true })
  isActive!: boolean;
}
