import { ValueTransformer } from 'typeorm';

// PostgreSQL devuelve los decimal como texto; así la API los entrega como número
export const decimalTransformer: ValueTransformer = {
  to: (value?: number | null) => value,
  from: (value?: string | null) =>
    value === null || value === undefined ? value : Number(value),
};
