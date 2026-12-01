import { ptBR, type ChaveDeTexto } from "./pt-BR";

/** Troca cada {nome} do texto pelo valor correspondente. Espaços sem valor ficam como estão. */
export function preencher(texto: string, valores: Record<string, string | number> = {}): string {
  return texto.replace(/\{(\w+)\}/g, (trecho, nome: string) =>
    nome in valores ? String(valores[nome]) : trecho,
  );
}

/**
 * Busca um texto da interface pela chave e preenche os espaços {assim}.
 *
 * Exemplo: t("ingrediente.titulo", { nome: "Maracujá" })
 */
export function t(chave: ChaveDeTexto, valores: Record<string, string | number> = {}): string {
  return preencher(ptBR[chave], valores);
}

export type { ChaveDeTexto };
