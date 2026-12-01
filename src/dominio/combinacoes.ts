/**
 * Regras das combinações (sem nada de banco ou de tela).
 */
import { ehCategoria, type Categoria } from "./categorias";

export const TIPOS = ["QUIMICA", "CONTRASTE", "TRADICAO"] as const;
export type Tipo = (typeof TIPOS)[number];

export const STATUS = ["VALIDADO_EM_COZINHA", "REFERENCIADO", "NAO_VERIFICADO"] as const;
export type Status = (typeof STATUS)[number];

/**
 * A+B é o mesmo que B+A: devolve o par sempre com o menor id primeiro,
 * que é como o banco guarda.
 */
export function ordenarPar(idA: number, idB: number): [number, number] {
  if (idA === idB) {
    throw new Error("Um ingrediente não pode combinar com ele mesmo.");
  }
  return idA < idB ? [idA, idB] : [idB, idA];
}

/** Uma combinação vista a partir de um ingrediente: "combina com <parceiro>". */
export type CombinacaoVista = {
  id: number;
  tipo: Tipo;
  intensidade: number;
  explicacao: string;
  status: Status;
  exemplo: boolean;
  parceiro: { slug: string; nome: string; categoria: string; exemplo: boolean };
  fonte: { nome: string; url: string | null; licenca: string };
};

export type Filtros = {
  categoria?: Categoria;
  tipo?: Tipo;
  soValidados: boolean;
};

/**
 * Lê os filtros do endereço da página (ex.: ?categoria=fruta&tipo=QUIMICA&validados=1).
 * Valores desconhecidos são ignorados, sem dar erro.
 */
export function lerFiltros(params: Record<string, string | string[] | undefined>): Filtros {
  const um = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const categoria = um(params.categoria);
  const tipo = um(params.tipo);
  return {
    categoria: ehCategoria(categoria) ? categoria : undefined,
    tipo: (TIPOS as readonly string[]).includes(tipo) ? (tipo as Tipo) : undefined,
    soValidados: um(params.validados) === "1",
  };
}

export function temFiltro(f: Filtros): boolean {
  return Boolean(f.categoria || f.tipo || f.soValidados);
}

/**
 * Aplica os filtros e separa as combinações por tipo (Química, Contraste, Tradição).
 * Dentro de cada tipo: mais intensa primeiro; empate em ordem alfabética.
 * Tipos sem nenhuma combinação não aparecem.
 */
export function filtrarEAgrupar(
  lista: CombinacaoVista[],
  filtros: Filtros,
): { tipo: Tipo; combinacoes: CombinacaoVista[] }[] {
  const filtradas = lista.filter(
    (c) =>
      (!filtros.categoria || c.parceiro.categoria === filtros.categoria) &&
      (!filtros.tipo || c.tipo === filtros.tipo) &&
      (!filtros.soValidados || c.status === "VALIDADO_EM_COZINHA"),
  );
  return TIPOS.map((tipo) => ({
    tipo,
    combinacoes: filtradas
      .filter((c) => c.tipo === tipo)
      .sort(
        (a, b) =>
          b.intensidade - a.intensidade || a.parceiro.nome.localeCompare(b.parceiro.nome, "pt-BR"),
      ),
  })).filter((g) => g.combinacoes.length > 0);
}
