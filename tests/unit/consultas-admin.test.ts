import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Banco } from "@/dados/conexao";
import {
  contagens,
  listarCombinacoesAdmin,
  listarFontesAdmin,
  listarIngredientesAdmin,
} from "@/dados/consultas/admin";
import { listarCreditos } from "@/dados/consultas/creditos";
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

describe("leituras do admin", () => {
  it("conta quantas combinações usam cada fonte", async () => {
    const [fonte] = await listarFontesAdmin(banco);
    expect(fonte?.usos).toBe(12);
  });

  it("conta as combinações de cada ingrediente, dos dois lados do par", async () => {
    const lista = await listarIngredientesAdmin(banco);
    expect(lista.find((i) => i.nome === "Coco (exemplo)")?.combinacoes).toBe(4);
    expect(lista.find((i) => i.nome === "Maracujá (exemplo)")?.combinacoes).toBe(5);
  });

  it("mostra os totais e a lista de combinações", async () => {
    expect(await contagens(banco)).toEqual({ ingredientes: 9, combinacoes: 12, fontes: 1 });
    expect(await listarCombinacoesAdmin(banco)).toHaveLength(12);
  });

  it("a página de créditos conta o que veio de cada fonte", async () => {
    const [seed] = await listarCreditos(banco);
    expect(seed).toMatchObject({ nome: "seed de teste", combinacoes: 12, ingredientes: 0 });
  });
});
