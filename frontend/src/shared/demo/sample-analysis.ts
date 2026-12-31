/*
 * Trabajo de ejemplo que el visitante "analiza" en la demostración. El informe ya
 * está calculado: aquí solo se reproduce el avance de sus etapas.
 */

export const SAMPLE_ANALYSIS_ID = "a0b8ab24-dc97-5dd8-90c7-7b3f40d68c78";
export const SAMPLE_FILE_NAME = "Ensayo_mineria_de_datos.pdf";

const STORAGE_KEY = "checkurref-demo-inicio";

/** Cuándo empieza cada etapa y cuándo termina el análisis, en milisegundos. */
const SEGMENT_AT = 1_200;
const VERIFY_AT = 2_600;
const DONE_AT = 9_000;

/** Avance al empezar y al terminar la verificación, los mismos del backend. */
const VERIFY_FROM = 30;
const VERIFY_TO = 95;

export type SampleProgress = { status: string; progress: number };

export function progressAt(elapsed: number): SampleProgress {
  if (elapsed >= DONE_AT) return { status: "completado", progress: 100 };
  if (elapsed >= VERIFY_AT) {
    const ratio = (elapsed - VERIFY_AT) / (DONE_AT - VERIFY_AT);
    return {
      status: "verificando",
      progress: Math.floor(VERIFY_FROM + ratio * (VERIFY_TO - VERIFY_FROM)),
    };
  }
  if (elapsed >= SEGMENT_AT) return { status: "segmentando", progress: 10 };
  return { status: "extrayendo", progress: 0 };
}

export function startSampleAnalysis(): void {
  window.sessionStorage.setItem(STORAGE_KEY, String(Date.now()));
}

/** Avance del trabajo de ejemplo; null si no se inició en esta visita. */
export function sampleProgress(): SampleProgress | null {
  const startedAt = Number(window.sessionStorage.getItem(STORAGE_KEY));
  return startedAt > 0 ? progressAt(Date.now() - startedAt) : null;
}
