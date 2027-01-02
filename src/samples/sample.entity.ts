import {
  Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne,
  PrimaryGeneratedColumn, UpdateDateColumn,
} from 'typeorm';
import { SampleStatus } from '../common/entities/sample-status.entity';
import { SampleType } from '../catalog/entities/sample-type.entity';
import { LabOrder } from '../orders/entities/order.entity';
import { User } from '../users/user.entity';

@Entity('samples')
export class LabSample {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'sample_code', unique: true, length: 50 })
  sampleCode!: string;

  @Index()
  @Column({ name: 'order_id', type: 'uuid' })
  orderId!: string;

  @ManyToOne(() => LabOrder, (order) => order.samples, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'order_id' })
  order!: LabOrder;

  @Column({ name: 'sample_type_id', type: 'uuid' })
  sampleTypeId!: string;

  @ManyToOne(() => SampleType, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'sample_type_id' })
  sampleType!: SampleType;

  @Column({ name: 'status_id', type: 'uuid' })
  statusId!: string;

  @ManyToOne(() => SampleStatus, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'status_id' })
  status!: SampleStatus;

  @Column({ name: 'received_by_user_id', type: 'uuid', nullable: true })
  receivedByUserId!: string | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'received_by_user_id' })
  receivedByUser!: User | null;

  @Column({ name: 'rejection_reason', type: 'text', nullable: true })
  rejectionReason!: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
