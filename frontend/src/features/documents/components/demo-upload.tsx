"use client";

import { FileText } from "lucide-react";
import { useRouter } from "next/navigation";
import { buttonStyles } from "@/shared/components/ui/button-styles";
import { cardStyles } from "@/shared/components/ui/card-styles";
import {
  SAMPLE_ANALYSIS_ID,
  SAMPLE_FILE_NAME,
  startSampleAnalysis,
} from "@/shared/demo/sample-analysis";
import { analysisHref } from "../upload-rules";

/** En la demostración, la zona de subida ofrece un trabajo de ejemplo. */
export function DemoUpload() {
  const router = useRouter();

  function handleAnalyze() {
    startSampleAnalysis();
    router.push(analysisHref(SAMPLE_ANALYSIS_ID, false));
  }

  return (
    <section
      aria-labelledby="titulo-ejemplo"
      className={`flex flex-col items-center gap-4 ${cardStyles({ size: "panel" })} px-5 py-8 text-center`}
    >
      <FileText aria-hidden="true" className="size-8 text-primary" />
      <div className="flex flex-col gap-1">
        <h2 id="titulo-ejemplo" className="text-title font-semibold tracking-normal break-all">
          {SAMPLE_FILE_NAME}
        </h2>
        <p className="text-small">
          Trabajo de ejemplo con 12 referencias en APA, algunas con errores.
        </p>
      </div>
      <div className="flex w-full flex-col justify-center gap-3 md:flex-row">
        <button type="button" onClick={handleAnalyze} className={buttonStyles()}>
          Analizar referencias
        </button>
        <a
          href={`/demo/pdf/${SAMPLE_FILE_NAME}`}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonStyles({ variant: "secondary" })}
        >
          Ver el PDF
        </a>
      </div>
    </section>
  );
}
