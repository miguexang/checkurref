/*
 * Reemplazo de la API en la demostración. Responde las mismas rutas con los
 * archivos de public/demo, que tienen la forma exacta de las respuestas del
 * backend. Nada se guarda: los cambios responden que no están disponibles.
 */
import type { ApiFailure, ApiResponse } from "@/shared/lib/api-client";
import { demoRoleOf } from "./roles";
import { SAMPLE_ANALYSIS_ID, sampleProgress, type SampleProgress } from "./sample-analysis";

export const DEMO_UNAVAILABLE = "Esta acción no está disponible en la demostración.";
const ONLY_SAMPLES = "En la demostración solo se comparan las referencias de ejemplo.";

type Result = ApiResponse | ApiFailure;
type Item = Record<string, unknown>;

export type DemoComparison = { label: string; reference: string; comparison: unknown };

function reply(status: number, body: unknown): ApiResponse {
  return { kind: "response", status, body };
}

const NOT_FOUND = reply(404, null);

async function file(name: string): Promise<Result> {
  try {
    const response = await fetch(`/demo/${name}.json`);
    if (!response.ok) return NOT_FOUND;
    return reply(200, await response.json());
  } catch {
    return { kind: "failed", reason: "network" };
  }
}

function isItem(value: unknown): value is Item {
  return typeof value === "object" && value !== null;
}

/** Cambia el cuerpo de una respuesta correcta; las demás pasan sin tocar. */
function mapBody(result: Result, change: (body: Item) => unknown): Result {
  if (result.kind !== "response" || result.status !== 200 || !isItem(result.body)) return result;
  return reply(200, change(result.body));
}

/** Deja en una página los elementos que cumplen el filtro. */
function filterPage(result: Result, keep: (item: Item) => boolean): Result {
  return mapBody(result, (body) => {
    const items = Array.isArray(body.items) ? body.items.filter(isItem).filter(keep) : [];
    return { ...body, items, total: items.length };
  });
}

function includes(value: unknown, search: string): boolean {
  return typeof value === "string" && value.toLowerCase().includes(search.toLowerCase());
}

/** Un análisis en curso todavía no tiene índice. */
function withProgress(item: Item, progress: SampleProgress | null): Item {
  if (item.analysis_id !== SAMPLE_ANALYSIS_ID || !progress || progress.status === "completado") {
    return item;
  }
  const detected = progress.status === "verificando";
  return {
    ...item,
    ...progress,
    norm: detected ? item.norm : null,
    total_references: detected ? item.total_references : null,
    index: null,
    index_level: null,
  };
}

async function history(search: string): Promise<Result> {
  const progress = sampleProgress();
  // El trabajo de ejemplo aparece en la lista cuando el visitante lo analiza.
  const page = filterPage(
    await file("analisis"),
    (item) =>
      (item.analysis_id !== SAMPLE_ANALYSIS_ID || progress !== null) &&
      includes(item.file_name, search),
  );
  return mapBody(page, (body) => ({
    ...body,
    items: Array.isArray(body.items)
      ? body.items.filter(isItem).map((item) => withProgress(item, progress))
      : [],
  }));
}

async function analysis(id: string, resource: string | undefined): Promise<Result> {
  const progress = id === SAMPLE_ANALYSIS_ID ? sampleProgress() : null;
  if (resource === "informe") {
    const running = progress !== null && progress.status !== "completado";
    if (running) return reply(409, null);
    const report = await file(`analisis/${id}/informe`);
    if (report.kind !== "response" || report.status !== 404) return report;
    // Sin informe: el análisis existe pero terminó con error, igual que en la API.
    const state = await file(`analisis/${id}`);
    return state.kind === "response" && state.status === 200 ? reply(409, null) : state;
  }
  const state = await file(`analisis/${id}`);
  if (resource === "pdf") {
    return mapBody(state, (body) => ({ url: `/demo/pdf/${String(body.file_name)}` }));
  }
  return resource === undefined
    ? mapBody(state, (body) => withProgress(body, progress))
    : NOT_FOUND;
}

function statistics(): Promise<Result> {
  const role = demoRoleOf(window.location.pathname) ?? "estudiante";
  const analyzed = role === "estudiante" && sampleProgress()?.status === "completado";
  return file(`estadisticas/${role}${analyzed ? "-con-ejemplo" : ""}`);
}

/** Referencias de ejemplo del Laboratorio, con la salida real de cada motor. */
export async function fetchDemoComparisons(): Promise<DemoComparison[]> {
  const result = await file("laboratorio/comparaciones");
  return result.kind === "response" && Array.isArray(result.body) ? result.body : [];
}

async function compare(payload: string | undefined): Promise<Result> {
  const { reference }: { reference?: string } = payload ? JSON.parse(payload) : {};
  const found = (await fetchDemoComparisons()).find((item) => item.reference === reference);
  return found ? reply(200, found.comparison) : reply(403, { detail: ONLY_SAMPLES });
}

/** Responde una petición a la API con los datos de la demostración. */
export async function demoRequest(path: string, method = "GET", payload?: string): Promise<Result> {
  const { pathname, searchParams } = new URL(path, "http://demo.local");
  const [section, id, resource] = pathname.split("/").slice(1);
  const search = searchParams.get("buscar") ?? "";

  if (method === "POST" && pathname === "/laboratorio/comparar") return compare(payload);
  if (method !== "GET") return reply(403, { detail: DEMO_UNAVAILABLE });
  if (id !== undefined && !/^[\w-]+$/.test(id)) return NOT_FOUND;

  switch (section) {
    case "analisis":
      return id === undefined ? history(search) : analysis(id, resource);
    case "lotes":
      if (id === undefined) return file("lotes");
      return file(resource === "exportacion" ? `lotes/${id}/exportacion` : `lotes/${id}`);
    case "usuarios": {
      const role = searchParams.get("rol");
      return filterPage(
        await file("usuarios"),
        (user) => includes(user.email, search) && (role === null || user.role === role),
      );
    }
    case "estadisticas":
      return statistics();
    case "laboratorio":
      return id === "benchmark" ? file("laboratorio/benchmark") : NOT_FOUND;
    default:
      return NOT_FOUND;
  }
}
