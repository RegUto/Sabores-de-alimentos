/**
 * Atualiza o banco com as migrations da pasta drizzle/.
 * Uso: npm run db:migrar
 */
import "./_ambiente";
import { fecharConexao } from "../src/dados/conexao";
import { migrar } from "../src/dados/migrar";

migrar()
  .then(() => console.log("Banco atualizado."))
  .catch((erro) => {
    console.error("Não foi possível atualizar o banco:", erro);
    process.exitCode = 1;
  })
  .finally(fecharConexao);
