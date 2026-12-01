/**
 * Conferência de login no servidor. Toda página e toda ação do admin chama exigirAdmin().
 * (O porteiro em src/proxy.ts é só uma primeira barreira; a conferência de verdade é esta.)
 */
import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { assinarSessao, DURACAO_SEGUNDOS, lerCookie, NOME_COOKIE, sessaoValida } from "./sessao";

export async function estaLogado(): Promise<boolean> {
  // Lemos o cookie direto do cabeçalho da requisição, e não com cookies(): no modo de
  // desenvolvimento do Next.js 16.4, ler com cookies() logo depois de uma ação às vezes
  // dispara um erro interno do próprio Next ("does not match either cookies or mutableCookies").
  // O resultado é o mesmo; para gravar e apagar o cookie continuamos usando cookies().
  const token = lerCookie((await headers()).get("cookie") ?? "", NOME_COOKIE);
  return sessaoValida(token);
}

/** Se não for o admin, manda para a tela de entrar e para tudo por aqui. */
export async function exigirAdmin(): Promise<void> {
  if (!(await estaLogado())) redirect("/admin/entrar");
}

export async function criarSessao(): Promise<void> {
  (await cookies()).set(NOME_COOKIE, await assinarSessao(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DURACAO_SEGUNDOS,
  });
}

export async function encerrarSessao(): Promise<void> {
  (await cookies()).delete(NOME_COOKIE);
}
