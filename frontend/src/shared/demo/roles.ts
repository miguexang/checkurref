import type { UserRole } from "@/shared/lib/supabase/database.types";

/** Cabecera interna con la que proxy.ts informa el rol de la sección visitada. */
export const DEMO_ROLE_HEADER = "x-demo-role";

const ROLE_BY_SECTION: Record<string, UserRole> = {
  estudiante: "estudiante",
  docente: "docente",
  admin: "admin",
};

/**
 * En la demostración no hay cuentas: el rol es el de la sección que se visita
 * (/estudiante, /docente o /admin). Null en las páginas públicas.
 */
export function demoRoleOf(pathname: string): UserRole | null {
  const section = pathname.split("/")[1] ?? "";
  return Object.hasOwn(ROLE_BY_SECTION, section) ? ROLE_BY_SECTION[section] : null;
}

/** Personas ficticias; las mismas de public/demo/usuarios.json. */
export const DEMO_NAMES: Record<UserRole, string> = {
  estudiante: "Valeria Cedeño Lara",
  docente: "Rosa Elena Murillo Vega",
  admin: "Gabriel Ortega Ruales",
};
