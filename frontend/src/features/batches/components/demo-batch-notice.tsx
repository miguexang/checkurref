import { FileX } from "lucide-react";
import Link from "next/link";
import { buttonStyles } from "@/shared/components/ui/button-styles";
import { EmptyState } from "@/shared/components/ui/empty-state";

/** En la demostración no se suben archivos: lleva a los lotes ya analizados. */
export function DemoBatchNotice() {
  return (
    <EmptyState
      icon={FileX}
      title="La subida no está disponible en la demostración"
      description="En el aplicativo completo, aquí se suben hasta 50 PDF y cada uno muestra su avance. Los lotes de ejemplo ya están analizados."
    >
      <Link href="/docente/lotes" className={buttonStyles()}>
        Ver los lotes de ejemplo
      </Link>
    </EmptyState>
  );
}
