import { BadRequestException } from '@nestjs/common';
import { isOutOfRange } from './results.helpers';

describe('isOutOfRange', () => {
  const range = { refMin: 12, refMax: 17.5, refText: null };
  const text = { refMin: null, refMax: null, refText: 'Negativo' };

  it.each([
    ['12', false],
    ['17.5', false],
    ['11.9', true],
    ['17.6', true],
  ])('compara %s con el rango 12 a 17.5', (value, expected) => {
    expect(isOutOfRange(value, range)).toBe(expected);
  });

  it('acepta rangos con un solo límite', () => {
    expect(isOutOfRange('250', { ...range, refMin: null, refMax: 200 })).toBe(
      true,
    );
    expect(isOutOfRange('0', { ...range, refMin: 0, refMax: null })).toBe(
      false,
    );
  });

  it('rechaza texto en un parámetro numérico', () => {
    expect(() => isOutOfRange('alto', range)).toThrow(BadRequestException);
    expect(() => isOutOfRange('14,2', range)).toThrow(BadRequestException);
  });

  it('compara con ref_text sin importar mayúsculas', () => {
    expect(isOutOfRange('NEGATIVO', text)).toBe(false);
    expect(isOutOfRange('Positivo', text)).toBe(true);
  });

  it('no marca nada si el parámetro no tiene referencia', () => {
    expect(
      isOutOfRange('Amarillo', { refMin: null, refMax: null, refText: null }),
    ).toBe(false);
  });
});
