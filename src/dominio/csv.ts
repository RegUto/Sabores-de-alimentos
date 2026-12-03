/**
 * Leitura de planilhas CSV para importação (sem nada de banco).
 *
 * Aceita o jeito que o Excel brasileiro salva: separador ";" ou ",", com ou sem acento
 * nos nomes das colunas, e arquivos em UTF-8 ou na codificação antiga do Windows.
 */
import Papa from "papaparse";
import { CATEGORIAS } from "./categorias";
import { STATUS, TIPOS } from "./combinacoes";
import { normalizar } from "./texto";
import { TIPOS_FONTE, USO_COMERCIAL } from "./validacao";
import { nomeCategoria, t } from "@/i18n";

export const TIPOS_IMPORTACAO = ["fontes", "ingredientes", "combinacoes"] as const;
export type TipoImportacao = (typeof TIPOS_IMPORTACAO)[number];

/** Colunas de cada modelo de planilha (os nomes podem vir com acento e maiúscula). */
export const COLUNAS: Record<TipoImportacao, { obrigatorias: string[]; opcionais: string[] }> = {
  fontes: {
    obrigatorias: ["nome", "tipo", "licenca"],
    opcionais: ["uso_comercial", "url", "acessado_em", "observacoes"],
  },
  ingredientes: {
    obrigatorias: ["nome", "categoria"],
    opcionais: ["sinonimos", "nome_ingles", "descricao", "origem", "fonte", "referencia"],
  },
  combinacoes: {
    obrigatorias: ["ingrediente_a", "ingrediente_b", "tipo", "intensidade", "explicacao", "fonte"],
    opcionais: ["status"],
  },
};

export const LIMITE_LINHAS = 5000;

/** Transforma os bytes do arquivo em texto, adivinhando a codificação. */
export function decodificar(bytes: Uint8Array): string {
  const utf8 = new TextDecoder("utf-8").decode(bytes);
  // Se aparecer o caractere de "não entendi" (�), o arquivo provavelmente veio do Excel antigo.
  const texto = utf8.includes("�") ? new TextDecoder("windows-1252").decode(bytes) : utf8;
  return texto.replace(/^﻿/, ""); // tira a marca invisível que o Excel põe no começo
}

/** "Licença", "LICENCA", " licença " → "licenca"; "Uso comercial" → "uso_comercial". */
export function nomeDaColuna(cabecalho: string): string {
  return normalizar(cabecalho).replace(/ /g, "_");
}

export type LinhaCsv = { numero: number; campos: Record<string, string> };

export function lerCsv(texto: string): { colunas: string[]; linhas: LinhaCsv[] } {
  const r = Papa.parse<string[]>(texto.trim(), { skipEmptyLines: "greedy" });
  const [cabecalho = [], ...resto] = r.data;
  const colunas = cabecalho.map(nomeDaColuna);
  const linhas = resto.map((valores, i) => {
    const campos: Record<string, string> = {};
    colunas.forEach((c, j) => {
      if (c) campos[c] = (valores[j] ?? "").trim();
    });
    // Linha 1 é o cabeçalho; a primeira linha de dados é a 2 (como no Excel).
    return { numero: i + 2, campos };
  });
  return { colunas, linhas };
}

/** Devolve a mensagem de erro se faltar coluna obrigatória; senão, null. */
export function conferirColunas(tipo: TipoImportacao, colunas: string[]): string | null {
  const faltando = COLUNAS[tipo].obrigatorias.filter((c) => !colunas.includes(c));
  return faltando.length
    ? `Faltam colunas na planilha: ${faltando.join(", ")}. Use o modelo de ${tipo}.`
    : null;
}

// ── Conversão de textos livres para os códigos do app ─────────────────

/** Procura o valor entre os códigos e os nomes amigáveis, sem ligar para acento/maiúscula. */
function paraCodigo<T extends string>(
  valor: string,
  codigos: readonly T[],
  nomeAmigavel: (c: T) => string,
): T | string {
  const v = normalizar(valor);
  if (!v) return "";
  const achado = codigos.find(
    (c) =>
      normalizar(c) === v ||
      normalizar(c.replace(/_/g, " ")) === v ||
      normalizar(nomeAmigavel(c)) === v,
  );
  return achado ?? valor; // valor desconhecido segue adiante e a validação acusa o erro
}

/** "01/12/2026" → "2026-12-01". Outros formatos passam como estão. */
export function paraData(valor: string): string {
  const m = valor.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return valor.trim();
  const [, d, mes, a] = m;
  return `${a}-${mes!.padStart(2, "0")}-${d!.padStart(2, "0")}`;
}

export function converterFonte(c: Record<string, string>): Record<string, string> {
  return {
    nome: c.nome ?? "",
    tipo: paraCodigo(c.tipo ?? "", TIPOS_FONTE, (v) => t(`tipoFonte.${v}`)),
    licenca: c.licenca ?? "",
    usoComercial: paraCodigo(c.uso_comercial || "INCERTO", USO_COMERCIAL, (v) =>
      t(`usoComercial.${v}`),
    ),
    url: c.url ?? "",
    acessadoEm: paraData(c.acessado_em ?? ""),
    observacoes: c.observacoes ?? "",
  };
}

export function converterIngrediente(c: Record<string, string>): Record<string, string> {
  return {
    nome: c.nome ?? "",
    categoria: paraCodigo(c.categoria ?? "", CATEGORIAS, nomeCategoria),
    // Na planilha, sinônimos vêm separados por vírgula ou ";" (ex.: "aipim | Sul, macaxeira").
    sinonimos: (c.sinonimos ?? "").split(/[;,]/).join("\n"),
    nomeIngles: c.nome_ingles ?? "",
    descricao: c.descricao ?? "",
    origem: c.origem ?? "",
    referencia: c.referencia ?? "",
  };
}

export function converterCombinacao(c: Record<string, string>) {
  return {
    ingredienteA: c.ingrediente_a ?? "",
    ingredienteB: c.ingrediente_b ?? "",
    fonte: c.fonte ?? "",
    tipo: paraCodigo(c.tipo ?? "", TIPOS, (v) => t(`tipo.${v}`)),
    intensidade: c.intensidade ?? "",
    explicacao: c.explicacao ?? "",
    status: paraCodigo(c.status || "NAO_VERIFICADO", STATUS, (v) => t(`status.${v}`)),
  };
}
