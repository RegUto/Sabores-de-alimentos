import { describe, expect, it } from "vitest";
import type { CombinacaoVista } from "@/dominio/combinacoes";
import { montarMapa, rotuloCurto } from "@/dominio/mapa";

function c(
  nome: string,
  intensidade: number,
  tipo: CombinacaoVista["tipo"] = "QUIMICA",
  status: CombinacaoVista["status"] = "NAO_VERIFICADO",
): CombinacaoVista {
  return {
    id: Math.random(),
    tipo,
    intensidade,
    explicacao: "x",
    status,
    exemplo: false,
    parceiro: { slug: nome, nome, categoria: "fruta", exemplo: false },
    fonte: { nome: "f", url: null, licenca: "l" },
  };
}

const distancia = (m: ReturnType<typeof montarMapa>, nome: string) => {
  const no = m.nos.find((x) => x.combinacao.parceiro.nome === nome)!;
  return Math.hypot(no.x - m.centro.x, no.y - m.centro.y);
};

describe("mapa de combinações", () => {
  it("combinação mais forte fica mais perto do centro e com linha mais grossa", () => {
    const m = montarMapa([c("Fraca", 1), c("Media", 2), c("Forte", 3)]);
    expect(distancia(m, "Forte")).toBeLessThan(distancia(m, "Media"));
    expect(distancia(m, "Media")).toBeLessThan(distancia(m, "Fraca"));
    const esp = (nome: string) => m.nos.find((x) => x.combinacao.parceiro.nome === nome)!.espessura;
    expect(esp("Forte")).toBeGreaterThan(esp("Fraca"));
  });

  it("o traço mostra o quanto foi verificado", () => {
    const m = montarMapa([
      c("A", 2, "QUIMICA", "VALIDADO_EM_COZINHA"),
      c("B", 2, "QUIMICA", "REFERENCIADO"),
      c("C", 2, "QUIMICA", "NAO_VERIFICADO"),
    ]);
    const traco = (nome: string) => m.nos.find((x) => x.combinacao.parceiro.nome === nome)!.traco;
    expect(traco("A")).toBe("");
    expect(traco("B")).not.toBe("");
    expect(traco("C")).not.toBe(traco("B"));
  });

  it("mostra no máximo 12 e conta as que ficaram de fora, mantendo as mais fortes", () => {
    const lista = Array.from({ length: 15 }, (_, i) => c(`Item ${i}`, i < 3 ? 1 : 3));
    const m = montarMapa(lista);
    expect(m.nos).toHaveLength(12);
    expect(m.ocultas).toBe(3);
    expect(m.nos.every((no) => no.combinacao.intensidade === 3)).toBe(true);
  });

  it("todos os pontos e nomes cabem dentro do desenho", () => {
    const lista = Array.from({ length: 12 }, (_, i) => c(`Item ${i}`, (i % 3) + 1));
    const m = montarMapa(lista);
    for (const no of m.nos) {
      expect(no.x).toBeGreaterThan(0);
      expect(no.x).toBeLessThan(m.largura);
      expect(no.rotuloY).toBeGreaterThan(0);
      expect(no.rotuloY).toBeLessThan(m.altura);
    }
  });

  it("agrupa os parceiros do mesmo tipo lado a lado", () => {
    const m = montarMapa([
      c("T1", 2, "TRADICAO"),
      c("Q1", 2, "QUIMICA"),
      c("T2", 2, "TRADICAO"),
      c("C1", 2, "CONTRASTE"),
    ]);
    expect(m.nos.map((no) => no.combinacao.tipo)).toEqual([
      "QUIMICA",
      "CONTRASTE",
      "TRADICAO",
      "TRADICAO",
    ]);
  });

  it("com um ou dois parceiros, eles ficam dos lados e o desenho é mais baixo", () => {
    const um = montarMapa([c("A", 2)]);
    expect(um.altura).toBeLessThan(320);
    expect(um.nos[0]!.y).toBe(um.centro.y); // na mesma altura do centro
    expect(um.nos[0]!.x).toBeGreaterThan(um.centro.x); // à direita

    const dois = montarMapa([c("A", 2), c("B", 2)]);
    expect(dois.nos.map((no) => no.y)).toEqual([dois.centro.y, dois.centro.y]);
    for (const no of dois.nos) {
      expect(no.x).toBeGreaterThan(0);
      expect(no.x).toBeLessThan(dois.largura);
    }
  });

  it("mapa vazio quando não há combinações", () => {
    expect(montarMapa([]).nos).toEqual([]);
  });
});

describe("rotuloCurto", () => {
  it("tira o '(exemplo)' e corta nomes muito longos", () => {
    expect(rotuloCurto("Coco (exemplo)")).toBe("Coco");
    expect(rotuloCurto("Queijo minas meia-cura curado")).toBe("Queijo minas…");
  });
});
