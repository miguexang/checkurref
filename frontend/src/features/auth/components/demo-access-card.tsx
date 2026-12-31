import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { cardStyles } from "@/shared/components/ui/card-styles";
import { homePathForRole, ROLE_LABELS } from "../rules";
import type { UserRole } from "../types";

const ROLES: { role: UserRole; description: string }[] = [
  { role: "estudiante", description: "Analiza un trabajo de ejemplo y revisa su informe." },
  { role: "docente", description: "Consulta lotes de un curso, ordenados por riesgo." },
  { role: "admin", description: "Compara los motores de extracción y revisa las cuentas." },
];

/** Acceso de la demostración: se elige un rol, sin iniciar sesión. */
export function DemoAccessCard() {
  return (
    <section
      id="ingresar"
      aria-labelledby="titulo-demo"
      className={`flex w-full flex-col gap-4 ${cardStyles({ size: "panel" })} p-6 md:max-w-sm`}
    >
      <h2 id="titulo-demo" className="text-title font-semibold tracking-normal">
        Explorar la demostración
      </h2>
      <ul className="flex flex-col gap-2">
        {ROLES.map(({ role, description }) => (
          <li key={role} className="flex">
            <Link
              href={homePathForRole(role)}
              className={`flex w-full items-center gap-3 ${cardStyles()} px-4 py-3 hover:border-hairline-strong`}
            >
              <span className="flex flex-1 flex-col">
                <span className="text-small font-semibold text-ink">{ROLE_LABELS[role]}</span>
                <span className="text-caption text-body">{description}</span>
              </span>
              <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-body" />
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-caption text-body">
        No requiere una cuenta. Los trabajos y las personas son ficticios.
      </p>
    </section>
  );
}
