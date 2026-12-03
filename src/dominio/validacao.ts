/**
 * Regras de preenchimento dos cadastros (admin e importação de CSV usam as mesmas).
 * Cada regra tem uma mensagem em português para mostrar a você quando algo está faltando.
 */
import { z } from "zod";
import { CATEGORIAS } from "./categorias";
import { STATUS, TIPOS } from "./combinacoes";

export const TIPOS_FONTE = [
  "ARTIGO_CIENTIFICO",
  "BANCO_DE_DADOS",
  "LIVRO",
  "PRATICA_PROPRIA",
  "OUTRO",
] as const;
export const USO_COMERCIAL = ["SIM", "NAO", "INCERTO"] as const;

/** Texto opcional: vazio vira "sem valor". */
const opcional = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v ? v : null));

const obrigatorio = (mensagem: string) => z.string({ error: mensagem }).trim().min(1, mensagem);

const idObrigatorio = (mensagem: string) =>
  z.coerce.number({ error: mensagem }).int(mensagem).positive(mensagem);

export const esquemaFonte = z.object({
  nome: obrigatorio("Informe o nome da fonte."),
  url: opcional.refine(
    (v) => v === null || /^https?:\/\/\S+$/i.test(v),
    "O endereço precisa começar com http:// ou https://",
  ),
  tipo: z.enum(TIPOS_FONTE, { error: "Escolha o tipo da fonte." }),
  licenca: obrigatorio("Informe a licença. Sem licença, a fonte não pode ser cadastrada."),
  usoComercial: z.enum(USO_COMERCIAL, {
    error: "Diga se a licença permite uso comercial (sim, não ou incerto).",
  }),
  acessadoEm: opcional.refine(
    (v) => v === null || (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))),
    "Data de acesso no formato AAAA-MM-DD (ex.: 2026-12-01).",
  ),
  observacoes: opcional,
});
export type DadosFonte = z.output<typeof esquemaFonte>;

/**
 * Sinônimos escritos um por linha, com a região opcional depois de uma barra:
 *   aipim | Sul e Sudeste
 *   macaxeira | Nordeste
 */
export function lerSinonimos(texto: string): { nome: string; regiao: string | null }[] {
  return texto
    .split(/\r?\n|;/)
    .map((linha) => {
      const [nome = "", regiao = ""] = linha.split("|").map((p) => p.trim());
      return { nome, regiao: regiao || null };
    })
    .filter((s) => s.nome !== "");
}

export function escreverSinonimos(lista: { nome: string; regiao: string | null }[]): string {
  return lista.map((s) => (s.regiao ? `${s.nome} | ${s.regiao}` : s.nome)).join("\n");
}

export const esquemaIngrediente = z.object({
  nome: obrigatorio("Informe o nome do ingrediente."),
  nomeIngles: opcional,
  categoria: z.enum(CATEGORIAS, { error: "Escolha a categoria." }),
  descricao: opcional,
  origem: opcional,
  sinonimos: z
    .string()
    .optional()
    .transform((v) => lerSinonimos(v ?? "")),
  /** Fonte do cadastro (opcional): id da fonte; vazio = sem fonte. */
  fonteId: z
    .union([z.literal(""), z.coerce.number().int().positive()])
    .optional()
    .transform((v) => (typeof v === "number" ? v : null)),
  referencia: opcional.refine(
    (v) => v === null || v.length <= 500,
    "Referência longa demais (máximo 500 caracteres).",
  ),
});
export type DadosIngrediente = z.output<typeof esquemaIngrediente>;

export const esquemaCombinacao = z
  .object({
    ingredienteAId: idObrigatorio("Escolha o primeiro ingrediente."),
    ingredienteBId: idObrigatorio("Escolha o segundo ingrediente."),
    tipo: z.enum(TIPOS, { error: "Escolha o tipo da combinação." }),
    intensidade: z.coerce
      .number({ error: "A intensidade vai de 1 a 3." })
      .int("A intensidade vai de 1 a 3.")
      .min(1, "A intensidade vai de 1 a 3.")
      .max(3, "A intensidade vai de 1 a 3."),
    explicacao: obrigatorio("Explique por que combina."),
    status: z.enum(STATUS, { error: "Escolha o status." }),
    fonteId: idObrigatorio("Escolha a fonte. Sem fonte, a combinação não entra."),
  })
  .refine((d) => d.ingredienteAId !== d.ingredienteBId, {
    message: "Escolha dois ingredientes diferentes.",
    path: ["ingredienteBId"],
  });
export type DadosCombinacao = z.output<typeof esquemaCombinacao>;

/** Erros de preenchimento, por campo: { nome: "Informe o nome..." }. */
export type ErrosDeCampo = Record<string, string>;

export function errosPorCampo(erro: z.ZodError): ErrosDeCampo {
  const erros: ErrosDeCampo = {};
  for (const problema of erro.issues) {
    const campo = String(problema.path[0] ?? "geral");
    erros[campo] ??= problema.message;
  }
  return erros;
}
