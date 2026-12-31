import { RolePage } from "@/features/auth/components/role-page";
import { AddWorksLoader } from "@/features/batches/components/add-works-form";
import { DemoBatchNotice } from "@/features/batches/components/demo-batch-notice";
import { PageSection, PageSectionSkeleton } from "@/shared/components/page-section";
import { isDemo } from "@/shared/demo/mode";

/** Agregar trabajos a un lote que ya existe, por ejemplo un archivo olvidado. */
export default function AddWorksPage() {
  return (
    <RolePage allow={["docente"]} skeleton={<PageSectionSkeleton back />}>
      {isDemo() ? (
        <PageSection
          eyebrow="Docente"
          title="Agregar trabajos"
          back={{ href: "/docente/lotes", label: "Lotes" }}
        >
          <DemoBatchNotice />
        </PageSection>
      ) : (
        <AddWorksLoader />
      )}
    </RolePage>
  );
}
