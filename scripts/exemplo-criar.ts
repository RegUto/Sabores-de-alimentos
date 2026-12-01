/**
 * Cria os dados de exemplo (FICTÍCIOS) para testar o app.
 * Uso: npm run exemplo:criar
 */
import "./_ambiente";
import { banco, fecharConexao } from "../src/dados/conexao";
import { criarExemplo, existeExemplo } from "../src/dados/exemplo";
import { migrar } from "../src/dados/migrar";

async function principal() {
  await migrar();
  if (await existeExemplo(banco())) {
    console.log(
      "Os dados de exemplo já existem. Para recriar: npm run exemplo:apagar e depois este comando.",
    );
    return;
  }
  const r = await criarExemplo(banco());
  console.log(
    `Criados ${r.ingredientes} ingredientes e ${r.combinacoes} combinações de EXEMPLO (fictícios).`,
  );
}

principal()
  .catch((erro) => {
    console.error("Não foi possível criar os dados de exemplo:", erro);
    process.exitCode = 1;
  })
  .finally(fecharConexao);
