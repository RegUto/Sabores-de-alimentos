/**
 * Troca a senha do banco do Supabase dentro do arquivo .env.producao.
 * Uso: npm.cmd run db:senha-producao
 *
 * Pergunta só a senha e monta o endereço sozinho (usuário, servidor e porta já estão
 * no arquivo). Caracteres especiais da senha são codificados como o endereço exige.
 * Útil depois de "Reset database password" no Supabase.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";

const ARQUIVO = ".env.producao";

async function principal() {
  const texto = readFileSync(ARQUIVO, "utf8");
  const linha = texto.split("\n").find((l) => l.startsWith("DATABASE_URL="));
  const url = linha?.slice("DATABASE_URL=".length).trim() ?? "";
  const m = url.match(/^(postgres(?:ql)?:\/\/)([^:]+):.*@([^@]+)$/);
  if (!m) {
    throw new Error(
      "Não achei um endereço válido em .env.producao. Cole de novo o endereço Session pooler do Supabase.",
    );
  }
  const [, inicio, usuario, servidor] = m;

  const rl = createInterface({ input: process.stdin });
  const linhas = rl[Symbol.asyncIterator]();
  process.stdout.write("Cole a senha do banco (só a senha) e aperte Enter: ");
  const { value } = await linhas.next();
  rl.close();
  const senha = String(value ?? "").trim();
  if (!senha) throw new Error("Nenhuma senha informada.");
  if (/your|password/i.test(senha) && senha.includes("[")) {
    throw new Error("Isso parece o texto [YOUR-PASSWORD], não a senha. Copie a senha de verdade.");
  }

  const nova = `${inicio}${usuario}:${encodeURIComponent(senha)}@${servidor}`;
  writeFileSync(ARQUIVO, texto.replace(/^DATABASE_URL=.*$/m, `DATABASE_URL=${nova}`));
  console.log("\nPronto. Senha gravada em .env.producao. Se quiser, limpe a tela com cls.");
}

principal().catch((erro: Error) => {
  console.error(`\nNada foi gravado: ${erro.message}`);
  process.exitCode = 1;
});
