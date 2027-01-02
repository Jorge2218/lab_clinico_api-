import {
  Column, CreateDateColumn, Entity, JoinColumn, ManyToOne,
  PrimaryGeneratedColumn, UpdateDateColumn,
} from 'typeorm';
import { LabOrder } from '../orders/entities/order.entity';
import { User } from '../users/user.entity';

export enum ReportStatus {
  GENERADO = 'generado',
  ENTREGADO = 'entregado',
  ANULADO = 'anulado',
}

@Entity('reports')
export class Report {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'report_number', unique: true, length: 50 })
  reportNumber!: string;

  @Column({ name: 'order_id', type: 'uuid' })
  orderId!: string;

  @ManyToOne(() => LabOrder, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'order_id' })
  order!: LabOrder;

  @Column({ name: 'generated_by_user_id', type: 'uuid' })
  generatedByUserId!: string;

  @ManyToOne(() => User, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'generated_by_user_id' })
  generatedByUser!: User;

  @Column({ name: 'delivered_by_user_id', type: 'uuid', nullable: true })
  deliveredByUserId!: string | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'delivered_by_user_id' })
  deliveredByUser!: User | null;

  @Column({ name: 'generated_at', type: 'timestamp' })
  generatedAt!: Date;

  @Column({ name: 'delivered_at', type: 'timestamp', nullable: true })
  deliveredAt!: Date | null;

  @Column({ name: 'delivered_to', type: 'varchar', length: 120, nullable: true })
  deliveredTo!: string | null;

  @Column({ type: 'varchar', length: 20, default: ReportStatus.GENERADO })
  status!: ReportStatus;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
