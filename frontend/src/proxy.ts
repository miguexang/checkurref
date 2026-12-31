import { NextResponse, type NextRequest } from "next/server";
import { isDemo } from "@/shared/demo/mode";
import { DEMO_ROLE_HEADER, demoRoleOf } from "@/shared/demo/roles";
import { redirectWithSession, updateSession } from "@/shared/lib/supabase/proxy";

/** Rutas que requieren sesión iniciada. */
const PROTECTED_PREFIXES = ["/estudiante", "/docente", "/admin", "/inicio"];

function isProtected(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/** Rutas de la sesión, que la demostración no usa: vuelven a la página pública. */
const SESSION_PATHS = ["/login", "/inicio", "/auth/callback", "/auth/signout"];

/** Sin cuentas: el rol es el de la sección visitada y no se consulta a Supabase. */
function demoProxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  if (SESSION_PATHS.includes(pathname)) {
    // 303: "Salir" llega con POST y la portada se pide con GET.
    return NextResponse.redirect(new URL("/", request.url), { status: 303 });
  }
  const headers = new Headers(request.headers);
  headers.delete(DEMO_ROLE_HEADER);
  const role = demoRoleOf(pathname);
  if (role) headers.set(DEMO_ROLE_HEADER, role);
  return NextResponse.next({ request: { headers } });
}

export async function proxy(request: NextRequest) {
  if (isDemo()) return demoProxy(request);

  const { response, userId } = await updateSession(request);
  const { pathname } = request.nextUrl;

  if (!userId && isProtected(pathname)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (userId && pathname === "/login") {
    return redirectWithSession(response, new URL("/inicio", request.url));
  }

  return response;
}

export const config = {
  // Excluye archivos estáticos e imágenes para no frenar su carga.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
