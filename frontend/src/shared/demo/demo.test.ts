import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { proxy } from "@/proxy";
import {
  apiDelete,
  apiGet,
  apiPost,
  type ApiFailure,
  type ApiResponse,
} from "@/shared/lib/api-client";
import { uploadPdf } from "@/shared/lib/pdf-upload";
import { DEMO_UNAVAILABLE, fetchDemoComparisons } from "./api";
import { DEMO_ROLE_HEADER, demoRoleOf } from "./roles";
import {
  progressAt,
  SAMPLE_ANALYSIS_ID,
  SAMPLE_FILE_NAME,
  startSampleAnalysis,
} from "./sample-analysis";

const PUBLIC = join(process.cwd(), "public");

type Page = { items: Record<string, unknown>[]; total: number };

function bodyOf<T>(result: ApiResponse | ApiFailure): T {
  if (result.kind !== "response") throw new Error("La demostración no respondió");
  return result.body as T;
}

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_DEMO_MODE", "true");
  window.sessionStorage.clear();
  vi.stubGlobal("fetch", async (url: string) => {
    const path = join(PUBLIC, url);
    return existsSync(path)
      ? new Response(readFileSync(path, "utf8"))
      : new Response("", { status: 404 });
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("datos de la demostración", () => {
  it("cada trabajo del historial y de los lotes tiene su informe y su PDF", async () => {
    startSampleAnalysis();
    const works = bodyOf<Page>(await apiGet("/analisis?pagina=1")).items;
    for (const batch of bodyOf<Page>(await apiGet("/lotes?pagina=1")).items) {
      const detail = bodyOf<{ works: Record<string, unknown>[] }>(
        await apiGet(`/lotes/${String(batch.id)}`),
      );
      expect(detail.works).toHaveLength(Number(batch.total_works));
      works.push(...detail.works);
      const exported = bodyOf<{ works: unknown[] }>(
        await apiGet(`/lotes/${String(batch.id)}/exportacion`),
      );
      expect(exported.works).toHaveLength(detail.works.length);
    }
    window.sessionStorage.clear();

    expect(works).toHaveLength(12);
    for (const work of works) {
      const path = `/analisis/${String(work.analysis_id)}`;
      expect(await apiGet(`${path}/informe`)).toMatchObject({
        status: work.status === "error" ? 409 : 200,
      });
      const { url } = bodyOf<{ url: string }>(await apiGet(`${path}/pdf`));
      expect(existsSync(join(PUBLIC, url))).toBe(true);
    }
  });

  it("no contiene correos reales", () => {
    const users = readFileSync(join(PUBLIC, "demo/usuarios.json"), "utf8");
    const emails = users.match(/[\w.]+@[\w.]+/g) ?? [];
    expect(emails).toHaveLength(12);
    expect(emails.every((email) => email.endsWith("@example.com"))).toBe(true);
  });
});

describe("respuestas de la demostración", () => {
  it("filtra las cuentas por rol y por correo", async () => {
    expect(bodyOf<Page>(await apiGet("/usuarios?pagina=1&rol=docente")).total).toBe(2);
    expect(bodyOf<Page>(await apiGet("/usuarios?pagina=1&buscar=VALERIA")).total).toBe(1);
  });

  it("rechaza los cambios y las subidas con un motivo", async () => {
    const expected = { status: 403, body: { detail: DEMO_UNAVAILABLE } };
    expect(await apiPost("/lotes", {})).toMatchObject(expected);
    expect(await apiDelete("/lotes/1")).toMatchObject(expected);
    const outcome = await uploadPdf("/analisis", new File(["%PDF-"], "a.pdf"), () => undefined);
    expect(outcome).toEqual({ kind: "error", message: DEMO_UNAVAILABLE, rejected: true });
  });

  it("compara solo las referencias de ejemplo", async () => {
    const [sample] = await fetchDemoComparisons();
    const known = await apiPost("/laboratorio/comparar", { reference: sample.reference });
    expect(known).toMatchObject({ status: 200, body: sample.comparison });
    const other = await apiPost("/laboratorio/comparar", { reference: "Otra referencia (2020)." });
    expect(other).toMatchObject({ status: 403 });
  });

  it("responde 404 a lo que no existe", async () => {
    expect(await apiGet("/analisis/no-existe/informe")).toMatchObject({ status: 404 });
    expect(await apiGet("/analisis/..%2Fusuarios")).toMatchObject({ status: 404 });
  });
});

describe("análisis del trabajo de ejemplo", () => {
  it("avanza por las etapas sin retroceder", () => {
    const states = [0, 1_500, 3_000, 8_900, 9_000].map(progressAt);
    expect(states.map((state) => state.status)).toEqual([
      "extrayendo",
      "segmentando",
      "verificando",
      "verificando",
      "completado",
    ]);
    const values = states.map((state) => state.progress);
    expect(values).toEqual([...values].sort((a, b) => a - b));
  });

  it("aparece en el historial al analizarlo y entrega el informe al terminar", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const names = async () =>
      bodyOf<Page>(await apiGet("/analisis?pagina=1")).items.map((item) => item.file_name);
    const report = () => apiGet(`/analisis/${SAMPLE_ANALYSIS_ID}/informe`);
    expect(await names()).not.toContain(SAMPLE_FILE_NAME);

    startSampleAnalysis();
    expect(await names()).toContain(SAMPLE_FILE_NAME);
    expect(await report()).toMatchObject({ status: 409 });

    vi.setSystemTime(Date.now() + 10_000);
    expect(await report()).toMatchObject({ status: 200 });
  });
});

describe("acceso a la demostración", () => {
  it("toma el rol de la sección visitada", () => {
    expect(demoRoleOf("/docente/lotes")).toBe("docente");
    expect(demoRoleOf("/")).toBeNull();
    expect(demoRoleOf("/constructor")).toBeNull();
  });

  it("informa el rol a la página y descarta el que envíe el navegador", async () => {
    const visit = async (path: string) =>
      proxy(
        new NextRequest(`http://localhost${path}`, { headers: { [DEMO_ROLE_HEADER]: "admin" } }),
      );
    const forwarded = `x-middleware-request-${DEMO_ROLE_HEADER}`;
    expect((await visit("/docente")).headers.get(forwarded)).toBe("docente");
    expect((await visit("/")).headers.get(forwarded)).toBeNull();
  });

  it("las rutas de la sesión vuelven a la portada", async () => {
    const response = await proxy(
      new NextRequest("http://localhost/auth/signout", { method: "POST" }),
    );
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe("http://localhost/");
  });
});
