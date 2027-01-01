import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { decimalTransformer } from './decimal.transformer';
import { Exam } from './exam.entity';

// Parámetros que mide un examen (ej. hemoglobina, hematocrito) con su rango de referencia
@Entity('exam_parameters')
export class ExamParameter {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'exam_id', type: 'uuid' })
  examId!: string;

  // Si se borra el examen, se borran sus parámetros
  @ManyToOne(() => Exam, (exam) => exam.parameters, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'exam_id' })
  exam!: Exam;

  @Column({ length: 100 })
  name!: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  unit!: string | null;

  @Column({
    name: 'ref_min',
    type: 'decimal',
    precision: 12,
    scale: 4,
    nullable: true,
    transformer: decimalTransformer,
  })
  refMin!: number | null;

  @Column({
    name: 'ref_max',
    type: 'decimal',
    precision: 12,
    scale: 4,
    nullable: true,
    transformer: decimalTransformer,
  })
  refMax!: number | null;

  // Para valores no numéricos (ej. "Negativo")
  @Column({ name: 'ref_text', type: 'varchar', length: 100, nullable: true })
  refText!: string | null;

  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder!: number;
}
