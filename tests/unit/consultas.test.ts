import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Banco } from "@/dados/conexao";
import { carregarIndice } from "@/dados/consultas/indice";
import { buscarIngrediente, listarCombinacoes } from "@/dados/consultas/ingrediente";
import { criarExemplo } from "@/dados/exemplo";
import { bancoDeTeste } from "../ajuda/banco-de-teste";

let banco: Banco;
let fechar: () => Promise<void>;

beforeAll(async () => {
  ({ banco, fechar } = await bancoDeTeste());
  await criarExemplo(banco);
});
afterAll(async () => {
  await fechar();
});

describe("leituras do banco", () => {
  it("o índice da busca traz os sinônimos de cada ingrediente", async () => {
    const indice = await carregarIndice(banco);
    const mandioca = indice.find((i) => i.slug === "mandioca-exemplo");
    expect(mandioca?.sinonimos.sort()).toEqual(["aipim", "macaxeira"]);
  });

  it("acha o ingrediente pelo endereço, ou devolve nada", async () => {
    expect((await buscarIngrediente(banco, "coco-exemplo"))?.nome).toBe("Coco (exemplo)");
    expect(await buscarIngrediente(banco, "nao-existe")).toBeNull();
  });

  it("lista as combinações dos dois lados do par (A+B e B+A)", async () => {
    // Coco foi criado depois de Maracujá e Mandioca e antes de Camarão e Cacau:
    // aparece como A em alguns pares e como B em outros.
    const coco = await buscarIngrediente(banco, "coco-exemplo");
    const lista = await listarCombinacoes(banco, coco!.id);
    const parceiros = lista.map((c) => c.parceiro.nome).sort();
    expect(parceiros).toEqual([
      "Cacau (exemplo)",
      "Camarão (exemplo)",
      "Mandioca (exemplo)",
      "Maracujá (exemplo)",
    ]);
    expect(lista.every((c) => c.fonte.nome === "seed de teste")).toBe(true);
  });
});
