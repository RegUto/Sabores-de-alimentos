"use server";

/**
 * Ação da importação de CSV. Como todas as ações do admin, começa conferindo o login.
 *
 * Passo 1 ("previa"): recebe o arquivo, confere as linhas e devolve a prévia. Nada é gravado.
 * Passo 2 ("confirmar"): recebe de volta o mesmo texto, confere de novo e grava as linhas válidas.
 */
import { exigirAdmin } from "@/auth/dal";
import { banco } from "@/dados/conexao";
import { ErroDeCadastro } from "@/dados/gravacao";
import {
  aplicarImportacao,
  planejarImportacao,
  type Previa,
  type ResultadoImportacao,
} from "@/dados/importacao";
import { decodificar, TIPOS_IMPORTACAO, type TipoImportacao } from "@/dominio/csv";
import { t } from "@/i18n";

const TAMANHO_MAXIMO = 2 * 1024 * 1024; // 2 MB

export type EstadoDaImportacao = {
  tipo?: TipoImportacao;
  texto?: string;
  previa?: Previa;
  resultado?: ResultadoImportacao;
  mensagem?: string;
};

export async function importarCsvAcao(
  _anterior: EstadoDaImportacao,
  formData: FormData,
): Promise<EstadoDaImportacao> {
  await exigirAdmin();

  const tipoTexto = String(formData.get("tipo") ?? "");
  if (!(TIPOS_IMPORTACAO as readonly string[]).includes(tipoTexto)) {
    return { mensagem: t("importar.tipo") };
  }
  const tipo = tipoTexto as TipoImportacao;

  if (formData.get("etapa") === "confirmar") {
    const texto = String(formData.get("texto") ?? "");
    if (texto.length > TAMANHO_MAXIMO) return { mensagem: t("importar.grande") };
    try {
      const resultado = await aplicarImportacao(banco(), tipo, texto);
      return { tipo, resultado };
    } catch (erro) {
      if (erro instanceof ErroDeCadastro) return { tipo, mensagem: erro.message };
      throw erro;
    }
  }

  const arquivo = formData.get("arquivo");
  if (!(arquivo instanceof File) || arquivo.size === 0) {
    return { tipo, mensagem: t("importar.semArquivo") };
  }
  if (arquivo.size > TAMANHO_MAXIMO) return { tipo, mensagem: t("importar.grande") };

  const texto = decodificar(new Uint8Array(await arquivo.arrayBuffer()));
  const previa = await planejarImportacao(banco(), tipo, texto);
  return { tipo, texto, previa };
}
