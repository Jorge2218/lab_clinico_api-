import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('sample_statuses')
export class SampleStatus {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true, length: 30 })
  code!: string;

  @Column({ length: 60 })
  label!: string;

  @Column({ name: 'sort_order', type: 'int' })
  sortOrder!: number;

  @Column({ name: 'is_terminal', default: false })
  isTerminal!: boolean;
}