import { describe, expect, it } from "vitest";
import { buscar, distancia, type EntradaDoIndice } from "@/dominio/busca";

const indice: EntradaDoIndice[] = [
  { slug: "maracuja", nome: "Maracujá", categoria: "fruta", exemplo: false, sinonimos: [] },
  {
    slug: "mandioca",
    nome: "Mandioca",
    categoria: "raiz",
    exemplo: false,
    sinonimos: ["aipim", "macaxeira"],
  },
  { slug: "manjericao", nome: "Manjericão", categoria: "erva", exemplo: false, sinonimos: [] },
  { slug: "mel", nome: "Mel", categoria: "doce", exemplo: false, sinonimos: [] },
  { slug: "sal", nome: "Sal", categoria: "condimento", exemplo: false, sinonimos: [] },
  {
    slug: "pimenta-de-cheiro",
    nome: "Pimenta-de-cheiro",
    categoria: "especiaria",
    exemplo: false,
    sinonimos: [],
  },
  { slug: "limao", nome: "Limão", categoria: "fruta", exemplo: false, sinonimos: ["limão-taiti"] },
];

const slugs = (termo: string) => buscar(termo, indice).map((r) => r.slug);

describe("busca de ingredientes", () => {
  it("ignora acento e maiúscula", () => {
    expect(slugs("MARACUJA")[0]).toBe("maracuja");
    expect(slugs("limao")[0]).toBe("limao");
  });

  it("acha pelo sinônimo regional e avisa qual foi", () => {
    const [primeiro] = buscar("macaxeira", indice);
    expect(primeiro?.slug).toBe("mandioca");
    expect(primeiro?.achadoPor).toBe("macaxeira");
    expect(slugs("aipim")[0]).toBe("mandioca");
  });

  it("sugere enquanto a pessoa ainda está digitando", () => {
    expect(slugs("mara")[0]).toBe("maracuja");
    expect(slugs("man")).toEqual(expect.arrayContaining(["mandioca", "manjericao"]));
  });

  it("tolera erro de digitação", () => {
    expect(slugs("maracuija")[0]).toBe("maracuja");
    expect(slugs("manjiricao")[0]).toBe("manjericao");
    expect(slugs("mandicoa")[0]).toBe("mandioca"); // letras trocadas de lugar
  });

  it("acha por uma palavra do meio do nome", () => {
    expect(slugs("cheiro")[0]).toBe("pimenta-de-cheiro");
  });

  it("não inventa parecido em palavras curtas", () => {
    expect(slugs("sal")).toEqual(["sal"]);
  });

  it("põe o nome exato antes dos parecidos", () => {
    expect(slugs("mel")[0]).toBe("mel");
  });

  it("devolve nada para busca vazia ou sem parecido", () => {
    expect(buscar("   ", indice)).toEqual([]);
    expect(buscar("xyzwq", indice)).toEqual([]);
  });
});

describe("distancia", () => {
  it("conta trocas, faltas e inversões", () => {
    expect(distancia("casa", "casa")).toBe(0);
    expect(distancia("casa", "cada")).toBe(1);
    expect(distancia("casa", "cas")).toBe(1);
    expect(distancia("casa", "csaa")).toBe(1);
  });
});
