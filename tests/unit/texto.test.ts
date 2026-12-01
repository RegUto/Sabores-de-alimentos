import { describe, expect, it } from "vitest";
import { ordenarPar } from "@/dominio/combinacoes";
import { gerarSlug, normalizar } from "@/dominio/texto";

describe("normalizar", () => {
  it("tira acento, maiúscula e espaço sobrando", () => {
    expect(normalizar("  Maracujá ")).toBe("maracuja");
    expect(normalizar("LIMÃO")).toBe("limao");
  });

  it("troca hífen e pontuação por espaço", () => {
    expect(normalizar("Pimenta-de-cheiro")).toBe("pimenta de cheiro");
    expect(normalizar("Queijo  minas, meia-cura")).toBe("queijo minas meia cura");
  });
});

describe("gerarSlug", () => {
  it("gera um endereço limpo", () => {
    expect(gerarSlug("Pimenta-de-cheiro (exemplo)")).toBe("pimenta-de-cheiro-exemplo");
  });
});

describe("ordenarPar", () => {
  it("põe sempre o menor id primeiro, para A+B ser igual a B+A", () => {
    expect(ordenarPar(7, 3)).toEqual([3, 7]);
    expect(ordenarPar(3, 7)).toEqual([3, 7]);
  });

  it("não aceita um ingrediente com ele mesmo", () => {
    expect(() => ordenarPar(4, 4)).toThrow();
  });
});
