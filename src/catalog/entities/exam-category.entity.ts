import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

// Áreas del laboratorio: hematología, bioquímica, inmunología, etc.
@Entity('exam_categories')
export class ExamCategory {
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
