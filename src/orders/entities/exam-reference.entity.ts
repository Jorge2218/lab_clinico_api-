import { Column, Entity, PrimaryColumn } from 'typeorm';

// Lectura del catálogo para validar y conservar el precio de cada ítem.
// El esquema de exams pertenece a CatalogModule.
@Entity({ name: 'exams', synchronize: false })
export class OrderExamReference {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({ type: 'numeric' })
  price!: string;

  @Column({ name: 'is_active', type: 'boolean' })
  isActive!: boolean;
}
