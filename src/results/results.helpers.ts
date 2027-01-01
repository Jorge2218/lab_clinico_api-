import { BadRequestException } from '@nestjs/common';
import type { ExamParameter } from '../catalog/entities/exam-parameter.entity';

const NUMBER_FORMAT = /^[+-]?\d+(\.\d+)?$/;

// Compara el valor con el rango del parámetro, o con ref_text si no es numérico
export function isOutOfRange(
  value: string,
  parameter: Pick<ExamParameter, 'refMin' | 'refMax' | 'refText'>,
): boolean {
  const { refMin, refMax, refText } = parameter;
  if (refMin != null || refMax != null) {
    if (!NUMBER_FORMAT.test(value)) {
      throw new BadRequestException(
        'Este parámetro tiene rango numérico: el valor debe ser un número (ej. 14.2)',
      );
    }
    const number = Number(value);
    return (
      (refMin != null && number < refMin) || (refMax != null && number > refMax)
    );
  }
  if (refText) {
    return value.toLowerCase() !== refText.trim().toLowerCase();
  }
  return false;
}
