import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Banco } from "@/dados/conexao";
import { carregarIndice } from "@/dados/consultas/indice";
import { buscarIngrediente, listarCombinacoes } from "@/dados/consultas/ingrediente";
import { apagarFonte } from "@/dados/gravacao";
import { aplicarImportacao, planejarImportacao } from "@/dados/importacao";
import { bancoDeTeste } from "../ajuda/banco-de-teste";

let banco: Banco;
let fechar: () => Promise<void>;
beforeEach(async () => {
  ({ banco, fechar } = await bancoDeTeste());
});
afterEach(async () => {
  await fechar();
});

const FONTES = [
  "nome;tipo;licença;uso comercial",
  "Minha cozinha;Prática própria;Própria;sim",
  "Livro sem licença;Livro;;não",
].join("\n");

const INGREDIENTES = [
  "nome;categoria;sinonimos",
  // O Excel põe aspas em volta de célula que tem ";" dentro.
  'Mandioca;Raiz e tubérculo;"aipim | Sul; macaxeira | Nordeste"',
  "Coco;fruta;",
  "Pedra;mineral;",
].join("\n");

const COMBINACOES = [
  "ingrediente_a;ingrediente_b;tipo;intensidade;explicacao;fonte;status",
  "macaxeira;Coco;Tradição;3;Teste;Minha cozinha;",
  "Coco;Mandioca;Química;2;Teste;;",
  "Coco;Mandioca;Química;2;Teste;Fonte inexistente;",
  "Coco;Abacaxi;Contraste;2;Teste;Minha cozinha;",
].join("\n");

describe("importação de CSV", () => {
  it("rejeita fonte sem licença e importa as outras", async () => {
    const previa = await planejarImportacao(banco, "fontes", FONTES);
    expect(previa.novos).toBe(1);
    expect(previa.comErro).toBe(1);
    expect(previa.linhas[1]?.erros.join(" ")).toMatch(/licença/i);

    const r = await aplicarImportacao(banco, "fontes", FONTES);
    expect(r).toEqual({ gravadas: 1, falhas: [], ignoradas: 1 });
  });

  it("a prévia não grava nada", async () => {
    await planejarImportacao(banco, "ingredientes", INGREDIENTES);
    expect(await carregarIndice(banco)).toEqual([]);
  });

  it("importa ingredientes com sinônimos e recusa categoria desconhecida", async () => {
    const r = await aplicarImportacao(banco, "ingredientes", INGREDIENTES);
    expect(r.gravadas).toBe(2);
    expect(r.ignoradas).toBe(1);
    const mandioca = (await carregarIndice(banco)).find((i) => i.nome === "Mandioca");
    expect(mandioca?.sinonimos.sort()).toEqual(["aipim", "macaxeira"]);
  });

  it("combinações: aceita sinônimo, rejeita linha sem fonte, fonte desconhecida e ingrediente desconhecido", async () => {
    await aplicarImportacao(banco, "fontes", FONTES);
    await aplicarImportacao(banco, "ingredientes", INGREDIENTES);

    const previa = await planejarImportacao(banco, "combinacoes", COMBINACOES);
    expect(previa.linhas.map((l) => l.acao)).toEqual(["novo", "erro", "erro", "erro"]);
    expect(previa.linhas[1]?.erros.join(" ")).toMatch(/sem fonte/i);
    expect(previa.linhas[2]?.erros.join(" ")).toMatch(/não cadastrada/i);
    expect(previa.linhas[3]?.erros.join(" ")).toMatch(/Abacaxi/);

    await aplicarImportacao(banco, "combinacoes", COMBINACOES);
    const coco = await buscarIngrediente(banco, "coco");
    const lista = await listarCombinacoes(banco, coco!.id);
    expect(lista.map((c) => [c.parceiro.nome, c.tipo, c.intensidade])).toEqual([
      ["Mandioca", "TRADICAO", 3],
    ]);
  });

  it("importar de novo atualiza em vez de duplicar", async () => {
    await aplicarImportacao(banco, "fontes", FONTES);
    const previa = await planejarImportacao(banco, "fontes", FONTES);
    expect(previa.atualiza).toBe(1);
    expect(previa.novos).toBe(0);
  });

  it("avisa quando faltam colunas ou a planilha está vazia", async () => {
    expect((await planejarImportacao(banco, "fontes", "nome;tipo\nX;Livro")).erroGeral).toMatch(
      /licenca/,
    );
    expect((await planejarImportacao(banco, "fontes", "nome;tipo;licenca\n")).erroGeral).toMatch(
      /vazia/,
    );
  });

  it("ingrediente pode trazer fonte e referência; fonte desconhecida é recusada", async () => {
    await aplicarImportacao(banco, "fontes", FONTES);
    const planilha = [
      "nome;categoria;fonte;referencia",
      "Cupuaçu;fruta;Minha cozinha;https://www.wikidata.org/wiki/Q1",
      "Bacuri;fruta;Fonte que não existe;",
    ].join("\n");
    const previa = await planejarImportacao(banco, "ingredientes", planilha);
    expect(previa.linhas.map((l) => l.acao)).toEqual(["novo", "erro"]);
    expect(previa.linhas[1]?.erros.join(" ")).toMatch(/não cadastrada/);

    await aplicarImportacao(banco, "ingredientes", planilha);
    const cupuacu = await buscarIngrediente(banco, "cupuacu");
    expect(cupuacu?.fonte?.nome).toBe("Minha cozinha");
    expect(cupuacu?.referencia).toBe("https://www.wikidata.org/wiki/Q1");

    // Fonte usada por ingrediente não pode ser apagada.
    const id = cupuacu!.fonteId!;
    await expect(apagarFonte(banco, id)).rejects.toThrow(/usada por ingredientes/);
  });
});
