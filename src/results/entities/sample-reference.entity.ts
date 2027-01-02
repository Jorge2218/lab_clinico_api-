import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

// Referencia a la tabla samples para leer la muestra y cambiar su estado.
// El esquema de samples pertenece a SamplesModule (turno 8).
@Entity({ name: 'samples', synchronize: false })
export class ResultSampleReference {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({ name: 'order_id', type: 'uuid' })
  orderId!: string;

  @Column({ name: 'sample_type_id', type: 'uuid' })
  sampleTypeId!: string;

  @Column({ name: 'status_id', type: 'uuid' })
  statusId!: string;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
