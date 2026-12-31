import { RolePage } from "@/features/auth/components/role-page";
import { DemoBatchNotice } from "@/features/batches/components/demo-batch-notice";
import { NewBatchForm } from "@/features/batches/components/new-batch-form";
import { PageSection, PageSectionSkeleton } from "@/shared/components/page-section";
import { isDemo } from "@/shared/demo/mode";

/** Nueva auditoría por lote (maqueta 15, HU-08). */
export default function NewBatchPage() {
  return (
    <RolePage allow={["docente"]} skeleton={<PageSectionSkeleton back />}>
      <PageSection
        eyebrow="Docente"
        title="Nueva auditoría por lote"
        back={{ href: "/docente/lotes", label: "Lotes" }}
      >
        {isDemo() ? <DemoBatchNotice /> : <NewBatchForm />}
      </PageSection>
    </RolePage>
  );
}
