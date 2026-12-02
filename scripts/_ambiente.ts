/**
 * Lê as configurações para os comandos da pasta scripts/.
 *
 * - Normal: lê o arquivo .env (banco local no seu computador).
 * - Com --producao: lê SÓ o arquivo .env.producao, que guarda o endereço do banco
 *   do Supabase. Esse arquivo fica só no seu computador (o git ignora).
 */
import { existsSync } from "node:fs";

const PRODUCAO = process.argv.includes("--producao");

if (PRODUCAO) {
  if (!existsSync(".env.producao")) {
    console.error(
      "Falta o arquivo .env.producao com a linha DATABASE_URL=... (veja o README, seção Deploy).",
    );
    process.exit(1);
  }
  process.loadEnvFile(".env.producao");
  if (!process.env.DATABASE_URL?.trim()) {
    console.error("O arquivo .env.producao existe, mas a linha DATABASE_URL está vazia.");
    process.exit(1);
  }
  console.log("Usando o banco de PRODUÇÃO (Supabase), do arquivo .env.producao.");
} else {
  try {
    process.loadEnvFile(".env");
  } catch {
    // Sem .env: segue com as variáveis já definidas (ou com o banco local).
  }
}
