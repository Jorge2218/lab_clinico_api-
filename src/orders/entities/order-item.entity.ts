import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { OrderExamReference } from './exam-reference.entity';
import { LabOrder } from './order.entity';

export enum OrderItemStatus {
  PENDIENTE = 'pendiente',
  COMPLETADO = 'completado',
  CANCELADO = 'cancelado',
}

@Entity('order_items')
@Unique(['orderId', 'examId'])
export class OrderItem {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'order_id', type: 'uuid' })
  orderId!: string;

  @ManyToOne(() => LabOrder, (order) => order.items, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'order_id' })
  order!: LabOrder;

  @Column({ name: 'exam_id', type: 'uuid' })
  examId!: string;

  @ManyToOne(() => OrderExamReference, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'exam_id' })
  exam!: OrderExamReference;

  @Column({ name: 'unit_price', type: 'numeric', precision: 12, scale: 2 })
  unitPrice!: string;

  @Column({ name: 'item_status', type: 'varchar', length: 30, default: OrderItemStatus.PENDIENTE })
  itemStatus!: OrderItemStatus;
}
