/**
 * Mostra no terminal as 4 variáveis que a Vercel precisa, prontas para colar.
 * Uso: npm.cmd run vercel:variaveis
 *
 * Junta: o login do admin (do .env) e o endereço do banco (do .env.producao),
 * trocando a porta 5432 pela 6543 (o "Transaction pooler", indicado para a Vercel).
 *
 * ATENÇÃO: o que aparece é secreto. Cole só na Vercel e limpe a tela depois (cls).
 */
import { readFileSync } from "node:fs";

function ler(arquivo: string): Record<string, string> {
  const valores: Record<string, string> = {};
  for (const linha of readFileSync(arquivo, "utf8").split(/\r?\n/)) {
    const m = linha.match(/^([A-Z_]+)=(.*)$/);
    if (m) valores[m[1]!] = m[2]!.trim();
  }
  return valores;
}

const env = ler(".env");
const producao = ler(".env.producao");
const banco = (producao.DATABASE_URL ?? "").replace(":5432/", ":6543/");

const faltando = [
  !banco && "DATABASE_URL (em .env.producao)",
  !env.ADMIN_EMAIL && "ADMIN_EMAIL (rode npm.cmd run admin:configurar)",
  !env.ADMIN_PASSWORD_HASH && "ADMIN_PASSWORD_HASH (rode npm.cmd run admin:configurar)",
  (env.SESSION_SECRET ?? "").length < 32 && "SESSION_SECRET (rode npm.cmd run admin:configurar)",
].filter(Boolean);

if (faltando.length) {
  console.error(`Falta: ${faltando.join("; ")}`);
  process.exitCode = 1;
} else {
  console.log("Copie as 4 linhas abaixo (entre as linhas tracejadas) e cole na Vercel,");
  console.log('no primeiro campo "Key" de Environment Variables. Ela separa sozinha.\n');
  console.log("-----------------------------------------------");
  console.log(`DATABASE_URL=${banco}`);
  console.log(`ADMIN_EMAIL=${env.ADMIN_EMAIL}`);
  console.log(`ADMIN_PASSWORD_HASH=${env.ADMIN_PASSWORD_HASH}`);
  console.log(`SESSION_SECRET=${env.SESSION_SECRET}`);
  console.log("-----------------------------------------------\n");
  console.log("Isto é secreto: depois de colar, limpe a tela com cls.");
}
