import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { decimalTransformer } from './decimal.transformer';
import { ExamCategory } from './exam-category.entity';
import { ExamParameter } from './exam-parameter.entity';
import { SampleType } from './sample-type.entity';

@Entity('exams')
export class Exam {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true, length: 30 })
  code!: string;

  @Column({ length: 150 })
  name!: string;

  @Column({ name: 'category_id', type: 'uuid' })
  categoryId!: string;

  // No se puede borrar un área que todavía tenga exámenes
  @ManyToOne(() => ExamCategory, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'category_id' })
  category!: ExamCategory;

  @Column({ name: 'sample_type_id', type: 'uuid' })
  sampleTypeId!: string;

  @ManyToOne(() => SampleType, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'sample_type_id' })
  sampleType!: SampleType;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: decimalTransformer,
  })
  price!: number;

  @Column({ name: 'turnaround_hours', type: 'int' })
  turnaroundHours!: number;

  @Column({ name: 'is_active', default: true })
  isActive!: boolean;

  @OneToMany(() => ExamParameter, (parameter) => parameter.exam)
  parameters!: ExamParameter[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
