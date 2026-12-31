/**
 * Modo demostración: el aplicativo funciona sin la API ni Supabase, con trabajos
 * ficticios ya analizados (public/demo). Se activa con NEXT_PUBLIC_DEMO_MODE=true.
 */
export function isDemo(): boolean {
  return process.env.NEXT_PUBLIC_DEMO_MODE === "true";
}
