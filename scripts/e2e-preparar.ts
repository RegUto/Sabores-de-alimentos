/**
 * Prepara o banco DESCARTÁVEL dos testes no navegador (Playwright):
 * apaga a pasta dados-locais/e2e, cria as tabelas e os dados de exemplo.
 * Chamado sozinho pelo `npm run test:e2e`; não precisa rodar à mão.
 */
import { rmSync } from "node:fs";
import path from "node:path";
import { banco, fecharConexao } from "../src/dados/conexao";
import { criarExemplo } from "../src/dados/exemplo";
import { migrar } from "../src/dados/migrar";

async function principal() {
  const pasta = process.env.PASTA_BANCO_LOCAL ?? "";
  // Trava de segurança: só apaga a pasta de teste, nunca o seu banco.
  if (path.normalize(pasta) !== path.normalize("./dados-locais/e2e")) {
    throw new Error(`Recusei apagar "${pasta}": este comando só mexe em dados-locais/e2e.`);
  }
  rmSync(pasta, { recursive: true, force: true });
  await migrar();
  await criarExemplo(banco());
  console.log("Banco de teste pronto.");
}

principal()
  .catch((erro) => {
    console.error(erro);
    process.exitCode = 1;
  })
  .finally(fecharConexao);
