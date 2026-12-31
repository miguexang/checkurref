import { Notice } from "@/shared/components/ui/notice";
import { isDemo } from "./mode";

/** Aviso de las pantallas internas; fuera de la demostración no aparece. */
export function DemoNotice() {
  if (!isDemo()) return null;
  return (
    <div className="mx-auto flex w-full max-w-content flex-col px-4 pt-4 md:px-8 print:hidden">
      <Notice>
        Demostración con trabajos y personas ficticios. Los informes son resultados reales del motor
        de análisis; subir archivos y guardar cambios está desactivado.
      </Notice>
    </div>
  );
}
