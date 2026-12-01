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
 * Exemplo: t("busca.nenhum", { termo: "xyz" })
 */
export function t(chave: ChaveDeTexto, valores: Record<string, string | number> = {}): string {
  return preencher(ptBR[chave], valores);
}

/** Nome da categoria para mostrar na tela. Se não houver tradução, mostra o código. */
export function nomeCategoria(codigo: string): string {
  const chave = `categoria.${codigo}`;
  return chave in ptBR ? ptBR[chave as ChaveDeTexto] : codigo;
}

export type { ChaveDeTexto };
