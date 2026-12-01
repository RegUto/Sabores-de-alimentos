import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Banco } from "@/dados/conexao";
import { listarCombinacoes } from "@/dados/consultas/ingrediente";
import {
  apagarFonte,
  ErroDeCadastro,
  salvarCombinacao,
  salvarFonte,
  salvarIngrediente,
} from "@/dados/gravacao";
import {
  esquemaCombinacao,
  esquemaFonte,
  esquemaIngrediente,
  errosPorCampo,
  lerSinonimos,
} from "@/dominio/validacao";
import { bancoDeTeste } from "../ajuda/banco-de-teste";

let banco: Banco;
let fechar: () => Promise<void>;
beforeEach(async () => {
  ({ banco, fechar } = await bancoDeTeste());
});
afterEach(async () => {
  await fechar();
});

const fonte = () =>
  esquemaFonte.parse({
    nome: "Minha cozinha",
    tipo: "PRATICA_PROPRIA",
    licenca: "Própria",
    usoComercial: "SIM",
  });
const ingrediente = (nome: string, sinonimos = "") =>
  esquemaIngrediente.parse({ nome, categoria: "fruta", sinonimos });

describe("validação dos formulários", () => {
  it("recusa fonte sem licença, com mensagem clara", () => {
    const r = esquemaFonte.safeParse({
      nome: "X",
      tipo: "LIVRO",
      licenca: "  ",
      usoComercial: "NAO",
    });
    expect(r.success).toBe(false);
    if (!r.success) expect(errosPorCampo(r.error).licenca).toMatch(/licença/i);
  });

  it("recusa combinação sem fonte e com o mesmo ingrediente dos dois lados", () => {
    const r = esquemaCombinacao.safeParse({
      ingredienteAId: "3",
      ingredienteBId: "3",
      tipo: "QUIMICA",
      intensidade: "2",
      explicacao: "x",
      status: "NAO_VERIFICADO",
      fonteId: "",
    });
    expect(r.success).toBe(false);
    if (!r.success) {
      const erros = errosPorCampo(r.error);
      expect(erros.fonteId).toMatch(/fonte/i);
    }
  });

  it("lê sinônimos um por linha, com região opcional", () => {
    expect(lerSinonimos("aipim | Sul\nmacaxeira\n\n")).toEqual([
      { nome: "aipim", regiao: "Sul" },
      { nome: "macaxeira", regiao: null },
    ]);
  });
});

describe("gravação", () => {
  it("grava a combinação na ordem certa mesmo se escolhida como B+A", async () => {
    const f = await salvarFonte(banco, fonte());
    const a = await salvarIngrediente(banco, ingrediente("Abacaxi"));
    const b = await salvarIngrediente(banco, ingrediente("Hortelã"));
    await salvarCombinacao(banco, {
      ingredienteAId: b.id,
      ingredienteBId: a.id,
      tipo: "TRADICAO",
      intensidade: 3,
      explicacao: "teste",
      status: "NAO_VERIFICADO",
      fonteId: f,
    });
    expect((await listarCombinacoes(banco, a.id))[0]?.parceiro.nome).toBe("Hortelã");
  });

  it("avisa quando a combinação já existe (inclusive invertida)", async () => {
    const f = await salvarFonte(banco, fonte());
    const a = await salvarIngrediente(banco, ingrediente("Abacaxi"));
    const b = await salvarIngrediente(banco, ingrediente("Hortelã"));
    const dados = {
      tipo: "TRADICAO" as const,
      intensidade: 3,
      explicacao: "teste",
      status: "NAO_VERIFICADO" as const,
      fonteId: f,
    };
    await salvarCombinacao(banco, { ...dados, ingredienteAId: a.id, ingredienteBId: b.id });
    await expect(
      salvarCombinacao(banco, { ...dados, ingredienteAId: b.id, ingredienteBId: a.id }),
    ).rejects.toBeInstanceOf(ErroDeCadastro);
  });

  it("não deixa repetir nome nem usar o sinônimo de outro ingrediente", async () => {
    await salvarIngrediente(banco, ingrediente("Mandioca", "aipim\nmacaxeira"));
    await expect(salvarIngrediente(banco, ingrediente("MANDIOCA"))).rejects.toThrow(/Já existe/);
    await expect(salvarIngrediente(banco, ingrediente("Aipim"))).rejects.toThrow(/sinônimo/);
    await expect(salvarIngrediente(banco, ingrediente("Batata", "macaxeira"))).rejects.toThrow(
      /sinônimo/,
    );
  });

  it("edita o ingrediente e troca os sinônimos", async () => {
    const m = await salvarIngrediente(banco, ingrediente("Mandioca", "aipim"));
    const editado = await salvarIngrediente(
      banco,
      ingrediente("Mandioca", "macaxeira | Nordeste"),
      m.id,
    );
    expect(editado.id).toBe(m.id);
    // "aipim" ficou livre de novo:
    await salvarIngrediente(banco, ingrediente("Aipim teste"));
  });

  it("explica por que não dá para apagar uma fonte em uso", async () => {
    const f = await salvarFonte(banco, fonte());
    const a = await salvarIngrediente(banco, ingrediente("Abacaxi"));
    const b = await salvarIngrediente(banco, ingrediente("Hortelã"));
    await salvarCombinacao(banco, {
      ingredienteAId: a.id,
      ingredienteBId: b.id,
      tipo: "QUIMICA",
      intensidade: 1,
      explicacao: "x",
      status: "NAO_VERIFICADO",
      fonteId: f,
    });
    await expect(apagarFonte(banco, f)).rejects.toThrow(/usada por combinações/);
  });
});
