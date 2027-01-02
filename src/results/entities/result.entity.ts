import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { ExamParameter } from '../../catalog/entities/exam-parameter.entity';
import { OrderItem } from '../../orders/entities/order-item.entity';
import { User } from '../../users/user.entity';
import { ResultSampleReference } from './sample-reference.entity';

export enum ReviewStatus {
  PENDIENTE = 'pendiente',
  APROBADO = 'aprobado',
  DEVUELTO = 'devuelto',
}

// Valor medido de un parámetro del examen en una muestra
@Entity('results')
@Unique(['sampleId', 'orderItemId', 'parameterId'])
export class Result {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'sample_id', type: 'uuid' })
  sampleId!: string;

  @ManyToOne(() => ResultSampleReference, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'sample_id' })
  sample!: ResultSampleReference;

  @Column({ name: 'order_item_id', type: 'uuid' })
  orderItemId!: string;

  @ManyToOne(() => OrderItem, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'order_item_id' })
  orderItem!: OrderItem;

  @Column({ name: 'parameter_id', type: 'uuid' })
  parameterId!: string;

  // Un parámetro con resultados ya no se puede borrar del catálogo
  @ManyToOne(() => ExamParameter, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'parameter_id' })
  parameter!: ExamParameter;

  @Column({ type: 'varchar', length: 255 })
  value!: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  unit!: string | null;

  @Column({ name: 'is_out_of_range', type: 'boolean', default: false })
  isOutOfRange!: boolean;

  @Column({ name: 'loaded_by_user_id', type: 'uuid' })
  loadedByUserId!: string;

  @ManyToOne(() => User, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'loaded_by_user_id' })
  loadedByUser!: User;

  @Column({ name: 'validated_by_user_id', type: 'uuid', nullable: true })
  validatedByUserId!: string | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'validated_by_user_id' })
  validatedByUser!: User | null;

  @Column({
    name: 'review_status',
    type: 'varchar',
    length: 20,
    default: ReviewStatus.PENDIENTE,
  })
  reviewStatus!: ReviewStatus;

  @Column({ name: 'review_notes', type: 'text', nullable: true })
  reviewNotes!: string | null;

  @Column({ name: 'validated_at', type: 'timestamp', nullable: true })
  validatedAt!: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
