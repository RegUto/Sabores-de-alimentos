/**
 * O "crachá" do admin: um cookie assinado com a chave SESSION_SECRET.
 * Quem não tem a chave não consegue fabricar um crachá válido.
 *
 * O crachá não guarda e-mail nem dado pessoal: só diz "é o admin" e quando expira.
 */
import { SignJWT, jwtVerify } from "jose";

export const NOME_COOKIE = "sabores_sessao";
export const DURACAO_SEGUNDOS = 7 * 24 * 60 * 60; // 7 dias

function chave(): Uint8Array {
  const segredo = process.env.SESSION_SECRET ?? "";
  if (segredo.length < 32) {
    throw new Error(
      "SESSION_SECRET ausente ou curta demais (mínimo 32 caracteres). Rode: npm run admin:configurar",
    );
  }
  return new TextEncoder().encode(segredo);
}

export async function assinarSessao(): Promise<string> {
  return new SignJWT({ papel: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${DURACAO_SEGUNDOS}s`)
    .sign(chave());
}

/** true só se o crachá for válido, assinado com a nossa chave e ainda não tiver expirado. */
export async function sessaoValida(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, chave(), { algorithms: ["HS256"] });
    return payload.papel === "admin";
  } catch {
    return false;
  }
}

/** Acha o valor de um cookie no cabeçalho "Cookie" da requisição ("a=1; b=2"). */
export function lerCookie(cabecalho: string, nome: string): string | undefined {
  for (const parte of cabecalho.split(";")) {
    const [chave, ...resto] = parte.trim().split("=");
    if (chave === nome) {
      try {
        return decodeURIComponent(resto.join("="));
      } catch {
        return undefined;
      }
    }
  }
  return undefined;
}

/** O admin está configurado no .env? */
export function adminConfigurado(): boolean {
  return Boolean(
    process.env.ADMIN_EMAIL?.trim() &&
    process.env.ADMIN_PASSWORD_HASH?.trim() &&
    (process.env.SESSION_SECRET ?? "").length >= 32,
  );
}
