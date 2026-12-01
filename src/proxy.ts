/**
 * Porteiro da área admin: quem não entrou é levado para /admin/entrar.
 *
 * É só a primeira barreira. Cada página e cada ação do admin confere o login
 * de novo no servidor (src/auth/dal.ts), então nada fica exposto mesmo que este arquivo falhe.
 */
import { NextResponse, type NextRequest } from "next/server";
import { NOME_COOKIE, sessaoValida } from "./auth/sessao";

export default async function proxy(req: NextRequest) {
  if (req.nextUrl.pathname === "/admin/entrar") return NextResponse.next();
  const valida = await sessaoValida(req.cookies.get(NOME_COOKIE)?.value).catch(() => false);
  if (!valida) return NextResponse.redirect(new URL("/admin/entrar", req.nextUrl));
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
