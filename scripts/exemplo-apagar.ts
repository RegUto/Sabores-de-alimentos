/**
 * Apaga TODOS os dados de exemplo (fictícios). Seus dados reais não são tocados.
 * Uso: npm run exemplo:apagar
 */
import "./_ambiente";
import { banco, fecharConexao } from "../src/dados/conexao";
import { apagarExemplo } from "../src/dados/exemplo";

async function principal() {
  const r = await apagarExemplo(banco());
  if (r.apagou) {
    console.log(`Dados de exemplo apagados (${r.ingredientes} ingredientes e tudo ligado a eles).`);
  } else {
    console.error(
      "Nada foi apagado: existem combinações REAIS ligadas a ingredientes ou fontes de exemplo.\n" +
        `Ids dessas combinações: ${r.bloqueadas.join(", ")}.\n` +
        "Mude-as para ingredientes/fontes reais (ou apague-as) na área admin e rode de novo.",
    );
    process.exitCode = 1;
  }
}

principal()
  .catch((erro) => {
    console.error("Não foi possível apagar os dados de exemplo:", erro);
    process.exitCode = 1;
  })
  .finally(fecharConexao);
