import { describe, expect, it } from "vitest";
import { filtrarEAgrupar, lerFiltros, type CombinacaoVista } from "@/dominio/combinacoes";

function combinacao(
  nome: string,
  tipo: CombinacaoVista["tipo"],
  intensidade: number,
  extra: { categoria?: string; status?: CombinacaoVista["status"] } = {},
): CombinacaoVista {
  return {
    id: Math.random(),
    tipo,
    intensidade,
    explicacao: "x",
    status: extra.status ?? "NAO_VERIFICADO",
    exemplo: false,
    parceiro: { slug: nome, nome, categoria: extra.categoria ?? "fruta", exemplo: false },
    fonte: { nome: "f", url: null, licenca: "l" },
  };
}

const lista = [
  combinacao("Coco", "TRADICAO", 2),
  combinacao("Abacaxi", "TRADICAO", 2),
  combinacao("Cacau", "TRADICAO", 3, { categoria: "doce" }),
  combinacao("Manjericão", "QUIMICA", 1, { categoria: "erva", status: "VALIDADO_EM_COZINHA" }),
];

const nomes = (grupos: ReturnType<typeof filtrarEAgrupar>) =>
  grupos.map((g) => [g.tipo, g.combinacoes.map((c) => c.parceiro.nome)]);

describe("filtrarEAgrupar", () => {
  it("agrupa na ordem Química, Contraste, Tradição e esconde tipo vazio", () => {
    const grupos = filtrarEAgrupar(lista, { soValidados: false });
    expect(grupos.map((g) => g.tipo)).toEqual(["QUIMICA", "TRADICAO"]);
  });

  it("ordena pela intensidade e, no empate, pelo nome", () => {
    expect(nomes(filtrarEAgrupar(lista, { soValidados: false }))[1]).toEqual([
      "TRADICAO",
      ["Cacau", "Abacaxi", "Coco"],
    ]);
  });

  it("filtra por categoria, tipo e só validados", () => {
    expect(nomes(filtrarEAgrupar(lista, { categoria: "doce", soValidados: false }))).toEqual([
      ["TRADICAO", ["Cacau"]],
    ]);
    expect(nomes(filtrarEAgrupar(lista, { tipo: "QUIMICA", soValidados: false }))).toEqual([
      ["QUIMICA", ["Manjericão"]],
    ]);
    expect(nomes(filtrarEAgrupar(lista, { soValidados: true }))).toEqual([
      ["QUIMICA", ["Manjericão"]],
    ]);
  });
});

describe("lerFiltros", () => {
  it("lê os filtros do endereço", () => {
    expect(lerFiltros({ categoria: "fruta", tipo: "QUIMICA", validados: "1" })).toEqual({
      categoria: "fruta",
      tipo: "QUIMICA",
      soValidados: true,
    });
  });

  it("ignora valores desconhecidos", () => {
    expect(lerFiltros({ categoria: "pedra", tipo: "MAGIA" })).toEqual({
      categoria: undefined,
      tipo: undefined,
      soValidados: false,
    });
  });
});
