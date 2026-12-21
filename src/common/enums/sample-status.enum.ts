export enum SampleStatusCode {
  REGISTRADA = 'registrada',
  RECIBIDA = 'recibida',
  EN_ANALISIS = 'en_analisis',
  RESULTADO_CARGADO = 'resultado_cargado',
  VALIDADA = 'validada',
  ENTREGADA = 'entregada',
  RECHAZADA = 'rechazada',
}

// Qué estado puede pasar a cual
export const TRANSICIONES_VALIDAS: Record<SampleStatusCode, SampleStatusCode[]> = {
  [SampleStatusCode.REGISTRADA]: [
    SampleStatusCode.RECIBIDA,
    SampleStatusCode.RECHAZADA,
  ],
  [SampleStatusCode.RECIBIDA]: [
    SampleStatusCode.EN_ANALISIS,
    SampleStatusCode.RECHAZADA,
  ],
  [SampleStatusCode.EN_ANALISIS]: [
    SampleStatusCode.RESULTADO_CARGADO,
    SampleStatusCode.RECHAZADA,
  ],
  [SampleStatusCode.RESULTADO_CARGADO]: [
    SampleStatusCode.VALIDADA,
    SampleStatusCode.EN_ANALISIS,
    SampleStatusCode.RECHAZADA,
  ],
  [SampleStatusCode.VALIDADA]: [
    SampleStatusCode.ENTREGADA,
  ],
  [SampleStatusCode.ENTREGADA]: [], // estado final
  [SampleStatusCode.RECHAZADA]: [], // estado final
};